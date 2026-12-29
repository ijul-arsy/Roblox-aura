
import { createServer } from "node:http";
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { toNodeHandler } from "@modelcontextprotocol/node";
import * as z from "zod/v4";

const handler = createMcpHandler(() => {
  const server = new McpServer({
    name: "roblox-aura",
    version: "1.0.0"
  });

  server.registerTool(
    "engine_status",
    {
      description: "Check Roblox Aura engine connection status",
      inputSchema: z.object({})
    },
    async () => ({
      content: [{
        type: "text",
        text: "Roblox Aura MCP server is running."
      }]
    })
  );

  return server;
});

const mcpHandler = toNodeHandler(handler);

const httpServer = createServer((req, res) => {
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ status: "ok" }));
    return;
  }

  if (req.url?.startsWith("/mcp")) {
    mcpHandler(req, res);
    return;
  }

  res.writeHead(404);
  res.end("Not found");
});

const PORT = Number(process.env.PORT || 3000);

httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`Roblox Aura MCP listening on port ${PORT}`);
});
