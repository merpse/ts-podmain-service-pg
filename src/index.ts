import http from "node:http";
import { Pool } from "pg";

const PORT = Number(process.env.PORT) || 3000;
const PORT_RETRIES = Number(process.env.PORT_RETRIES) || 5;

const pool = new Pool({
  host: process.env.PGHOST || "localhost",
  port: Number(process.env.PGPORT) || 5432,
  database: process.env.PGDATABASE || "weatherdb",
  user: process.env.PGUSER || "weatheruser",
  password: process.env.PGPASSWORD || "weatherpass",
});

const json = (res: http.ServerResponse, status: number, body: unknown): void => {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
};

const getCityFromPath = (path: string): string | null => {
  const segments = path.split("/").filter(Boolean);
  if (segments.length === 2 && segments[0] === "weather") {
    return decodeURIComponent(segments[1]);
  }
  return null;
};

const server = http.createServer(async (req, res) => {
  const method = req.method || "GET";
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  if (method === "GET" && url.pathname === "/health") {
    try {
      await pool.query("SELECT 1");
      json(res, 200, { status: "ok", db: "connected", uptime: process.uptime() });
    } catch (error) {
      json(res, 500, { status: "error", db: "disconnected", error: (error as Error).message });
    }
    return;
  }

  if (method === "GET" && url.pathname === "/hello") {
    json(res, 200, { message: "Hello from TypeScript running inside Podman with Postgres" });
    return;
  }

  if (method === "GET" && url.pathname === "/weather") {
    try {
      const result = await pool.query(
        `SELECT id, city, country, condition, temperature_c, observed_at
         FROM weather_observations
         ORDER BY observed_at DESC
         LIMIT 20`
      );
      json(res, 200, { count: result.rowCount ?? 0, items: result.rows });
    } catch (error) {
      json(res, 500, { error: "Failed to fetch weather data", details: (error as Error).message });
    }
    return;
  }

  const city = getCityFromPath(url.pathname);
  if (method === "GET" && city) {
    try {
      const result = await pool.query(
        `SELECT id, city, country, condition, temperature_c, observed_at
         FROM weather_observations
         WHERE lower(city) = lower($1)
         ORDER BY observed_at DESC
         LIMIT 1`,
        [city]
      );

      if (!result.rowCount) {
        json(res, 404, { error: `No weather data found for ${city}` });
        return;
      }

      json(res, 200, result.rows[0]);
    } catch (error) {
      json(res, 500, { error: "Failed to fetch city weather", details: (error as Error).message });
    }
    return;
  }

  json(res, 404, {
    error: "not found",
    routes: ["GET /health", "GET /hello", "GET /weather", "GET /weather/:city"],
  });
});

const startServerWithPortRetry = (port: number, retriesLeft: number): void => {
  server.once("error", (error: NodeJS.ErrnoException) => {
    if (error.code === "EADDRINUSE" && retriesLeft > 0) {
      const nextPort = port + 1;
      console.warn(`Port ${port} is busy. Retrying on ${nextPort}...`);
      startServerWithPortRetry(nextPort, retriesLeft - 1);
      return;
    }

    console.error(`Failed to start server on port ${port}:`, error.message);
    process.exit(1);
  });

  server.listen(port, () => {
    if (port !== PORT) {
      console.warn(`Requested port ${PORT} was unavailable. Using ${port} instead.`);
    }
    console.log(`Service listening on http://0.0.0.0:${port}`);
    console.log(`Try: curl http://localhost:${port}/weather`);
  });
};

startServerWithPortRetry(PORT, PORT_RETRIES);
