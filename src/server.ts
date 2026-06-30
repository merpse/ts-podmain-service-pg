import http from "node:http";

export interface QueryResultLike {
  rowCount?: number | null;
  rows: unknown[];
}

export interface Queryable {
  query: (text: string, values?: unknown[]) => Promise<QueryResultLike>;
}

export interface LoggerLike {
  log: (message: string) => void;
  warn: (message: string) => void;
  error: (message: string) => void;
}

const json = (res: http.ServerResponse, status: number, body: unknown): void => {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
};

export const getCityFromPath = (path: string): string | null => {
  const segments = path.split("/").filter(Boolean);
  if (segments.length === 2 && segments[0] === "weather") {
    return decodeURIComponent(segments[1]);
  }
  return null;
};

export const createServer = (pool: Queryable, uptimeProvider: () => number = () => process.uptime()): http.Server => {
  return http.createServer(async (req, res) => {
    const method = req.method || "GET";
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

    if (method === "GET" && url.pathname === "/health") {
      try {
        await pool.query("SELECT 1");
        json(res, 200, { status: "ok", db: "connected", uptime: uptimeProvider() });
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
};

export const startServerWithPortRetry = (
  server: http.Server,
  requestedPort: number,
  retriesLeft: number,
  logger: LoggerLike = console
): void => {
  const tryListen = (port: number, attemptsLeft: number): void => {
    server.once("error", (error: NodeJS.ErrnoException) => {
      if (error.code === "EADDRINUSE" && attemptsLeft > 0) {
        const nextPort = port + 1;
        logger.warn(`Port ${port} is busy. Retrying on ${nextPort}...`);
        tryListen(nextPort, attemptsLeft - 1);
        return;
      }

      logger.error(`Failed to start server on port ${port}: ${error.message}`);
      process.exit(1);
    });

    server.listen(port, () => {
      if (port !== requestedPort) {
        logger.warn(`Requested port ${requestedPort} was unavailable. Using ${port} instead.`);
      }
      logger.log(`Service listening on http://0.0.0.0:${port}`);
      logger.log(`Try: curl http://localhost:${port}/weather`);
    });
  };

  tryListen(requestedPort, retriesLeft);
};
