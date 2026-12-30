
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
import puppeteer from "puppeteer-core";
import { ffmpeg, browser, gpuArgs } from "./tools.mjs";

const [, , mode, output, ...args] = process.argv;

const ROOT = process.cwd();
const FPS = 24;
const SCALE = Number(process.env.S ?? 1);
const WIDTH = Math.round(1080 * SCALE / 2) * 2;
const HEIGHT = Math.round(1920 * SCALE / 2) * 2;
const QUALITY = process.env.Q ?? 1;
const FILM = process.env.M ?? "";
const FRAME_TIMEOUT = Number(process.env.FRAME_TIMEOUT_MS ?? 180000);

const FFMPEG = ffmpeg();
const BROWSER = browser();

if (!FFMPEG || !BROWSER) {
  throw new Error("FFmpeg atau browser tidak ditemukan. Jalankan node setup.mjs.");
}

if (!["video", "still"].includes(mode)) {
  throw new Error("Mode harus video atau still.");
}

if (!output) {
  throw new Error("Output belum ditentukan.");
}

const sinks = new Map();

const server = http.createServer(async (req, res) => {
  const url = decodeURIComponent(
    new URL(req.url, "http://localhost").pathname
  );

  if (req.method !== "POST") {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  const sink = sinks.get(url);

  if (!sink) {
    console.error("UNKNOWN POST ENDPOINT:", url);
    res.writeHead(404);
    res.end("Unknown render endpoint");
    return;
  }

  try {
    const chunks = [];

    for await (const chunk of req) {
      chunks.push(chunk);
    }

    const data = Buffer.concat(chunks);

    if (!data.length) {
      throw new Error("Frame kosong diterima.");
    }

    await sink(data);

    res.writeHead(200);
    res.end("ok");
  } catch (error) {
    console.error("FRAME UPLOAD ERROR:", error);
    res.writeHead(500);
    res.end("Frame upload failed");
  }
});

server.listen(0, "127.0.0.1");
await new Promise(resolve => server.once("listening", resolve));

const BASE = `http://127.0.0.1:${server.address().port}`;

const MIME = {
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".html": "text/html",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".bin": "application/octet-stream",
  ".glb": "model/gltf-binary",
  ".wasm": "application/wasm"
};

function log(message) {
  console.log(`[${new Date().toISOString()}] ${message}`);
}

function waitForProcess(child) {
  return new Promise((resolve, reject) => {
    child.once("error", reject);

    child.once("close", (code, signal) => {
      if (code === 0) {
        resolve();
      } else {
        reject(
          new Error(
            `FFmpeg berhenti. Code: ${code}, signal: ${signal}`
          )
        );
      }
    });
  });
}

function createEncoder(file, extraArgs = []) {
  fs.mkdirSync(path.dirname(file), { recursive: true });

  const child = spawn(FFMPEG, [
    "-v", "warning",
    "-y",
    "-f", "rawvideo",
    "-pix_fmt", "rgba",
    "-s", `${WIDTH}x${HEIGHT}`,
    "-r", String(FPS),
    "-i", "-",
    "-vf", "vflip,scale=out_color_matrix=bt709:out_range=tv",
    ...extraArgs,
    file
  ], {
    stdio: ["pipe", "inherit", "inherit"]
  });

  const finished = waitForProcess(child);
  finished.catch(() => {});

  return { child, finished };
}

async function writeFrame(encoder, data) {
  const child = encoder.child;

  if (child.stdin.destroyed || child.stdin.writableEnded) {
    throw new Error("Input FFmpeg sudah tertutup.");
  }

  if (!child.stdin.write(data)) {
    await new Promise((resolve, reject) => {
      child.stdin.once("drain", resolve);
      child.stdin.once("error", reject);
    });
  }
}

async function closeEncoder(encoder) {
  const child = encoder.child;

  if (!child.stdin.destroyed && !child.stdin.writableEnded) {
    child.stdin.end();
  }

  await encoder.finished;
}

async function stopEncoder(encoder) {
  const child = encoder.child;

  if (child.exitCode !== null || child.signalCode !== null) {
    return;
  }

  if (!child.stdin.destroyed && !child.stdin.writableEnded) {
    child.stdin.end();
  }

  const result = await Promise.race([
    encoder.finished.then(
      () => "closed",
      error => {
        console.error("FFMPEG EXIT:", error.message);
        return "closed";
      }
    ),
    new Promise(resolve => setTimeout(() => resolve("timeout"), 5000))
  ]);

  if (result === "timeout") {
    console.error("FFmpeg tidak berhenti normal. Mengirim SIGTERM.");
    child.kill("SIGTERM");

    await Promise.race([
      encoder.finished.catch(() => {}),
      new Promise(resolve => setTimeout(resolve, 5000))
    ]);
  }
}

async function attachFiles(page) {
  const session = await page.createCDPSession();

  session.on("Fetch.requestPaused", async event => {
    try {
      // POST frame tidak dicegat sebagai file statis.
      if (event.request.method === "POST") {
        await session.send("Fetch.continueRequest", {
          requestId: event.requestId
        });
        return;
      }

      const url = decodeURIComponent(
        new URL(event.request.url).pathname
      );

      if (url === "/favicon.ico") {
        await session.send("Fetch.fulfillRequest", {
          requestId: event.requestId,
          responseCode: 204
        });
        return;
      }

      let relative = url.replace(/^\/+/, "");

      if (relative.startsWith("mesh/")) {
        relative = relative.replace(/^mesh\//, "bake/") + ".bin";
      }

      const file = path.resolve(ROOT, relative);
      const check = path.relative(ROOT, file);

      const safe =
        check !== "" &&
        !check.startsWith("..") &&
        !path.isAbsolute(check);

      const exists =
        safe &&
        fs.existsSync(file) &&
        fs.statSync(file).isFile();

      if (!exists) {
        console.log("404 STATIC FILE:", url);

        await session.send("Fetch.fulfillRequest", {
          requestId: event.requestId,
          responseCode: 404
        });
        return;
      }

      await session.send("Fetch.fulfillRequest", {
        requestId: event.requestId,
        responseCode: 200,
        responseHeaders: [{
          name: "content-type",
          value: MIME[path.extname(file).toLowerCase()] ??
            "application/octet-stream"
        }],
        body: fs.readFileSync(file).toString("base64")
      });
    } catch (error) {
      console.error("FILE INTERCEPTION ERROR:", error);

      await session.send("Fetch.failRequest", {
        requestId: event.requestId,
        errorReason: "Failed"
      }).catch(() => {});
    }
  });

  // Hanya pola file aset. Jangan gunakan BASE + "/*".
  await session.send("Fetch.enable", {
    patterns: [
      { urlPattern: "*/film.html*" },
      { urlPattern: "*.js*" },
      { urlPattern: "*.mjs*" },
      { urlPattern: "*.json*" },
      { urlPattern: "*/mesh/*" },
      { urlPattern: "*/img/*" },
      { urlPattern: "*/favicon.ico" }
    ]
  });
}

async function openBrowser() {
  const instance = await puppeteer.launch({
    executablePath: BROWSER,
    headless: "shell",
    pipe: true,
    args: gpuArgs(),
    protocolTimeout: 600000
  });

  try {
    const page = await instance.newPage();

    page.on("pageerror", error => {
      console.error(
        "PAGE ERROR:",
        String(error.stack ?? error).slice(0, 2000)
      );
    });

    page.on("console", message => {
      if (message.type() === "error") {
        console.error(
          "BROWSER:",
          message.text().slice(0, 2000)
        );
      }
    });

    page.on("requestfailed", request => {
      console.error(
        "REQUEST FAILED:",
        request.url(),
        request.failure()?.errorText
      );
    });

    await attachFiles(page);

    await page.goto(
      `${BASE}/film.html?w=${WIDTH}&h=${HEIGHT}&q=${QUALITY}&m=${FILM}`,
      {
        waitUntil: "load",
        timeout: 180000
      }
    );

    await page.waitForFunction(
      "window.ready",
      { timeout: 180000 }
    );

    log("Browser ready");

    return { instance, page };
  } catch (error) {
    await instance.close();
    throw error;
  }
}

async function renderFrame(page, frame, endpoint) {
  let timer;

  try {
    await Promise.race([
      page.evaluate(
        (t, u) => window.shot(t, u),
        frame / FPS,
        endpoint
      ),

      new Promise((_, reject) => {
        timer = setTimeout(
          () => reject(
            new Error(`Frame ${frame + 1} timeout`)
          ),
          FRAME_TIMEOUT
        );
      })
    ]);
  } finally {
    clearTimeout(timer);
  }
}

async function renderStills() {
  const times = args.map(Number).filter(Number.isFinite);

  if (!times.length) {
    throw new Error("Masukkan waktu still.");
  }

  const workers = Math.max(
    1,
    Math.min(Number(process.env.J ?? 3), times.length)
  );

  fs.mkdirSync(output, { recursive: true });

  const queue = [...times];

  log(`STILL PLAN: ${times.length} gambar, ${workers} worker`);

  await Promise.all(
    Array.from({ length: workers }, async () => {
      const { instance, page } = await openBrowser();

      try {
        while (queue.length) {
          const time = queue.shift();
          const endpoint = `/s${time}`;

          const file = path.join(
            output,
            `${time.toFixed(2).padStart(5, "0")}.jpg`
          );

          const encoder = createEncoder(file, [
            "-frames:v", "1",
            "-q:v", "2",
            "-pix_fmt", "yuvj420p"
          ]);

          sinks.set(endpoint, async data => {
            encoder.child.stdin.end(data);
            await encoder.finished;
          });

          try {
            log(`RENDERING STILL ${time}`);

            await renderFrame(page, time * FPS, endpoint);
            await encoder.finished;

            log(`STILL DONE ${time}`);
          } catch (error) {
            console.error("STILL ERROR:", error);
            await stopEncoder(encoder);
            throw error;
          } finally {
            sinks.delete(endpoint);
          }
        }
      } finally {
        await instance.close();
      }
    })
  );
}

async function renderVideo() {
  const workerCount = Math.max(1, Number(args[0] ?? 2));
  const startSeconds = Number(args[1] ?? 0);
  const endSeconds = Number(args[2] ?? process.env.LEN ?? 12);

  const startFrame = Math.round(startSeconds * FPS);
  const endFrame = Math.round(endSeconds * FPS);
  const totalFrames = endFrame - startFrame;

  if (totalFrames <= 0) {
    throw new Error("Durasi video tidak valid.");
  }

  const tempDirectory = path.resolve(`${output}_parts`);
  const outputAbsolute = path.resolve(output);

  fs.mkdirSync(tempDirectory, { recursive: true });
  fs.mkdirSync(path.dirname(outputAbsolute), { recursive: true });

  const resume = process.env.RESUME === "1";

  if (!resume) {
    for (const file of fs.readdirSync(tempDirectory)) {
      if (file.endsWith(".ok")) {
        fs.unlinkSync(path.join(tempDirectory, file));
      }
    }
  }

  const requestedChunks = Number(process.env.CHUNKS ?? 0);

  const chunkFrames = Number(
    process.env.CHUNK_FRAMES ??
    (
      requestedChunks > 0
        ? Math.ceil(totalFrames / requestedChunks)
        : 48
    )
  );

  if (!Number.isFinite(chunkFrames) || chunkFrames < 1) {
    throw new Error("CHUNK_FRAMES tidak valid.");
  }

  const jobs = [];

  for (
    let start = startFrame;
    start < endFrame;
    start += chunkFrames
  ) {
    jobs.push([
      start,
      Math.min(endFrame, start + chunkFrames)
    ]);
  }

  const workers = Math.min(workerCount, jobs.length);
  const startedAt = Date.now();

  log(
    `RENDER PLAN: ${jobs.length} chunks, ` +
    `${chunkFrames} frames/chunk, ` +
    `${workers} browser worker(s)`
  );

  let done = 0;

  const chunkFiles = jobs.map(([start]) =>
    path.join(tempDirectory, `${start}.mp4`)
  );

  const queue = jobs.filter(([start, end]) => {
    const part = path.join(tempDirectory, `${start}.mp4`);
    const marker = path.join(tempDirectory, `${start}.ok`);

    if (
      resume &&
      fs.existsSync(marker) &&
      fs.existsSync(part) &&
      fs.statSync(part).size > 0
    ) {
      done += end - start;
      log(`RESUME: chunk ${start} selesai`);
      return false;
    }

    return true;
  });

  await Promise.all(
    Array.from({ length: workers }, async () => {
      const { instance, page } = await openBrowser();

      try {
        while (queue.length) {
          const [a, z] = queue.shift();

          const chunkFile = path.join(
            tempDirectory,
            `${a}.mp4`
          );

          const doneFile = path.join(
            tempDirectory,
            `${a}.ok`
          );

          const endpoint = `/v${a}`;

          const encoder = createEncoder(chunkFile, [
            "-c:v", "libx264",
            "-crf", "14",
            "-preset", "fast",
            "-pix_fmt", "yuv420p",
            "-colorspace", "bt709",
            "-color_primaries", "bt709",
            "-color_trc", "bt709"
          ]);

          sinks.set(endpoint, async data => {
            await writeFrame(encoder, data);
          });

          try {
            for (let i = a; i < z; i++) {
              console.log(
                `RENDERING FRAME ${i + 1}/${totalFrames}`
              );

              await renderFrame(page, i, endpoint);

              done++;

              console.log(
                `FRAME DONE ${done}/${totalFrames}`
              );
            }

            sinks.delete(endpoint);

            await closeEncoder(encoder);

            if (
              !fs.existsSync(chunkFile) ||
              fs.statSync(chunkFile).size === 0
            ) {
              throw new Error(`Chunk ${a} kosong.`);
            }

            fs.writeFileSync(doneFile, "ok");

            log(
              `CHUNK DONE ${a}-${z - 1} | ` +
              `${done}/${totalFrames} frames | ` +
              `${((Date.now() - startedAt) / 1000).toFixed(1)}s`
            );
          } catch (error) {
            sinks.delete(endpoint);

            console.error(
              "CHUNK RENDER ERROR:",
              error.stack ?? error
            );

            await stopEncoder(encoder);

            throw error;
          }
        }
      } finally {
        await instance.close();
      }
    })
  );

  const listFile = path.join(tempDirectory, "l.txt");

  fs.writeFileSync(
    listFile,
    chunkFiles
      .map(file => `file '${path.basename(file)}'`)
      .join("\n")
  );

  log("Menggabungkan chunk video...");

  execFileSync(
    FFMPEG,
    [
      "-v", "error",
      "-y",
      "-f", "concat",
      "-safe", "0",
      "-i", listFile,
      "-c", "copy",
      outputAbsolute
    ],
    {
      cwd: tempDirectory,
      stdio: "inherit"
    }
  );

  if (
    !fs.existsSync(outputAbsolute) ||
    fs.statSync(outputAbsolute).size === 0
  ) {
    throw new Error("Video output tidak berhasil dibuat.");
  }

  log(`VIDEO SELESAI: ${outputAbsolute}`);
  log(`Total frame: ${totalFrames}`);
  log(
    `Durasi proses: ${((Date.now() - startedAt) / 1000).toFixed(1)}s`
  );
}

try {
  if (mode === "still") {
    await renderStills();
  } else {
    await renderVideo();
  }
} catch (error) {
  console.error("\nRENDER FAILED:");
  console.error(error.stack ?? error);
  process.exitCode = 1;
} finally {
  sinks.clear();

  await new Promise(resolve => server.close(resolve));
}
