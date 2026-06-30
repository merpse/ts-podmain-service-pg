"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startServerWithPortRetry = exports.createServer = exports.getCityFromPath = void 0;
const node_http_1 = __importDefault(require("node:http"));
const json = (res, status, body) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
};
const getCityFromPath = (path) => {
    const segments = path.split("/").filter(Boolean);
    if (segments.length === 2 && segments[0] === "weather") {
        return decodeURIComponent(segments[1]);
    }
    return null;
};
exports.getCityFromPath = getCityFromPath;
const createServer = (pool, uptimeProvider = () => process.uptime()) => {
    return node_http_1.default.createServer(async (req, res) => {
        const method = req.method || "GET";
        const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
        if (method === "GET" && url.pathname === "/health") {
            try {
                await pool.query("SELECT 1");
                json(res, 200, { status: "ok", db: "connected", uptime: uptimeProvider() });
            }
            catch (error) {
                json(res, 500, { status: "error", db: "disconnected", error: error.message });
            }
            return;
        }
        if (method === "GET" && url.pathname === "/hello") {
            json(res, 200, { message: "Hello from TypeScript running inside Podman with Postgres" });
            return;
        }
        if (method === "GET" && url.pathname === "/weather") {
            try {
                const result = await pool.query(`SELECT id, city, country, condition, temperature_c, observed_at
           FROM weather_observations
           ORDER BY observed_at DESC
           LIMIT 20`);
                json(res, 200, { count: result.rowCount ?? 0, items: result.rows });
            }
            catch (error) {
                json(res, 500, { error: "Failed to fetch weather data", details: error.message });
            }
            return;
        }
        const city = (0, exports.getCityFromPath)(url.pathname);
        if (method === "GET" && city) {
            try {
                const result = await pool.query(`SELECT id, city, country, condition, temperature_c, observed_at
           FROM weather_observations
           WHERE lower(city) = lower($1)
           ORDER BY observed_at DESC
           LIMIT 1`, [city]);
                if (!result.rowCount) {
                    json(res, 404, { error: `No weather data found for ${city}` });
                    return;
                }
                json(res, 200, result.rows[0]);
            }
            catch (error) {
                json(res, 500, { error: "Failed to fetch city weather", details: error.message });
            }
            return;
        }
        json(res, 404, {
            error: "not found",
            routes: ["GET /health", "GET /hello", "GET /weather", "GET /weather/:city"],
        });
    });
};
exports.createServer = createServer;
const startServerWithPortRetry = (server, requestedPort, retriesLeft, logger = console) => {
    const tryListen = (port, attemptsLeft) => {
        server.once("error", (error) => {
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
exports.startServerWithPortRetry = startServerWithPortRetry;
