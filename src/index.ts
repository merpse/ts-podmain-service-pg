import http from "node:http";

const PORT = Number(process.env.PORT) || 3000;

interface RouteHandler {
  (req: http.IncomingMessage, res: http.ServerResponse): void;
}

const routes: Record<string, RouteHandler> = {
  "/health": (_req, res) => {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok", uptime: process.uptime() }));
  },
  "/hello": (_req, res) => {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "Hello from TypeScript running inside Podman" }));
  },
};

const server = http.createServer((req, res) => {
  const handler = routes[req.url ?? ""];
  if (handler) {
    handler(req, res);
    return;
  }
  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "not found" }));
});

server.listen(PORT, () => {
  console.log(`Service listening on http://0.0.0.0:${PORT}`);
  console.log(`Try: curl http://localhost:${PORT}/health`);
});
