"use strict";
/// <reference types="node" />
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const strict_1 = __importDefault(require("node:assert/strict"));
const node_test_1 = __importDefault(require("node:test"));
const server_1 = require("../src/server");
const startOnRandomPort = async (server) => {
    await new Promise((resolve) => {
        server.listen(0, () => resolve());
    });
    const address = server.address();
    if (!address || typeof address === "string") {
        throw new Error("Unable to read server address");
    }
    return address.port;
};
const stopServer = async (server) => {
    await new Promise((resolve, reject) => {
        server.close((error) => {
            if (error) {
                reject(error);
                return;
            }
            resolve();
        });
    });
};
(0, node_test_1.default)("getCityFromPath returns decoded city", () => {
    strict_1.default.equal((0, server_1.getCityFromPath)("/weather/San%20Jose"), "San Jose");
    strict_1.default.equal((0, server_1.getCityFromPath)("/weather/Manila"), "Manila");
    strict_1.default.equal((0, server_1.getCityFromPath)("/weather"), null);
    strict_1.default.equal((0, server_1.getCityFromPath)("/health"), null);
});
(0, node_test_1.default)("GET /hello returns greeting", async () => {
    const pool = {
        query: async () => ({ rowCount: 0, rows: [] }),
    };
    const server = (0, server_1.createServer)(pool, () => 123.45);
    const port = await startOnRandomPort(server);
    const response = await fetch(`http://127.0.0.1:${port}/hello`);
    const data = (await response.json());
    strict_1.default.equal(response.status, 200);
    strict_1.default.equal(data.message.includes("TypeScript"), true);
    await stopServer(server);
});
(0, node_test_1.default)("GET /health returns connected on successful query", async () => {
    const pool = {
        query: async () => ({ rowCount: 1, rows: [{ ok: 1 }] }),
    };
    const server = (0, server_1.createServer)(pool, () => 42);
    const port = await startOnRandomPort(server);
    const response = await fetch(`http://127.0.0.1:${port}/health`);
    const data = (await response.json());
    strict_1.default.equal(response.status, 200);
    strict_1.default.equal(data.status, "ok");
    strict_1.default.equal(data.db, "connected");
    strict_1.default.equal(data.uptime, 42);
    await stopServer(server);
});
(0, node_test_1.default)("GET /weather/:city returns 404 when city is not found", async () => {
    const pool = {
        query: async () => ({ rowCount: 0, rows: [] }),
    };
    const server = (0, server_1.createServer)(pool);
    const port = await startOnRandomPort(server);
    const response = await fetch(`http://127.0.0.1:${port}/weather/Nowhere`);
    const data = (await response.json());
    strict_1.default.equal(response.status, 404);
    strict_1.default.equal(data.error.includes("No weather data found"), true);
    await stopServer(server);
});
(0, node_test_1.default)("GET unknown route returns 404 with route hints", async () => {
    const pool = {
        query: async () => ({ rowCount: 0, rows: [] }),
    };
    const server = (0, server_1.createServer)(pool);
    const port = await startOnRandomPort(server);
    const response = await fetch(`http://127.0.0.1:${port}/unknown`);
    const data = (await response.json());
    strict_1.default.equal(response.status, 404);
    strict_1.default.equal(data.error, "not found");
    strict_1.default.equal(Array.isArray(data.routes), true);
    strict_1.default.equal(data.routes.includes("GET /health"), true);
    await stopServer(server);
});
