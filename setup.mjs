// node setup.mjs - install packages, browser, FFmpeg and bake 3D shapes
import fs from "node:fs";
import { execSync } from "node:child_process";

const run = command => {
  console.log(">", command);
  execSync(command, { stdio: "inherit" });
};

const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 22 || (major === 22 && minor < 12)) {
  throw new Error(`Node.js 22.12 or newer is required. Current: ${process.versions.node}`);
}

if (!fs.existsSync("node_modules/three") || !fs.existsSync("node_modules/puppeteer-core")) {
  run("npm install --no-audit --no-fund");
}

const { ffmpeg, browser } = await import("./tools.mjs");

if (!ffmpeg()) run("npm install --no-audit --no-fund ffmpeg-static");
if (!browser()) run("npx --yes @puppeteer/browsers install chrome-headless-shell@stable --path ./chrome");

fs.mkdirSync("out", { recursive: true });
fs.mkdirSync("bake", { recursive: true });
run("node bake.mjs");

console.log(
  "ffmpeg:", ffmpeg() ?? "MISSING",
  "\nbrowser:", browser() ?? "MISSING",
  "\nshapes:", fs.readdirSync("bake").filter(file => file.endsWith(".bin")).length,
  "\nTest picture: S=.25 Q=.2 node render.mjs still out/test 1.2 6.9"
);
