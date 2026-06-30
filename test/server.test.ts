/// <reference types="node" />

import assert from "node:assert/strict";
import test from "node:test";
import type http from "node:http";
import { createServer, getCityFromPath, type Queryable } from "../src/server";

const startOnRandomPort = async (server: http.Server): Promise<number> => {
  await new Promise<void>((resolve) => {
    server.listen(0, () => resolve());
  });

  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("Unable to read server address");
  }

  return address.port;
};

const stopServer = async (server: http.Server): Promise<void> => {
  await new Promise<void>((resolve, reject) => {
    server.close((error?: Error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });
};

test("getCityFromPath returns decoded city", () => {
  assert.equal(getCityFromPath("/weather/San%20Jose"), "San Jose");
  assert.equal(getCityFromPath("/weather/Manila"), "Manila");
  assert.equal(getCityFromPath("/weather"), null);
  assert.equal(getCityFromPath("/health"), null);
});

test("GET /hello returns greeting", async () => {
  const pool: Queryable = {
    query: async () => ({ rowCount: 0, rows: [] }),
  };
  const server = createServer(pool, () => 123.45);

  const port = await startOnRandomPort(server);
  const response = await fetch(`http://127.0.0.1:${port}/hello`);
  const data = (await response.json()) as { message: string };

  assert.equal(response.status, 200);
  assert.equal(data.message.includes("TypeScript"), true);

  await stopServer(server);
});

test("GET /health returns connected on successful query", async () => {
  const pool: Queryable = {
    query: async () => ({ rowCount: 1, rows: [{ ok: 1 }] }),
  };
  const server = createServer(pool, () => 42);

  const port = await startOnRandomPort(server);
  const response = await fetch(`http://127.0.0.1:${port}/health`);
  const data = (await response.json()) as { status: string; db: string; uptime: number };

  assert.equal(response.status, 200);
  assert.equal(data.status, "ok");
  assert.equal(data.db, "connected");
  assert.equal(data.uptime, 42);

  await stopServer(server);
});

test("GET /weather/:city returns 404 when city is not found", async () => {
  const pool: Queryable = {
    query: async () => ({ rowCount: 0, rows: [] }),
  };
  const server = createServer(pool);

  const port = await startOnRandomPort(server);
  const response = await fetch(`http://127.0.0.1:${port}/weather/Nowhere`);
  const data = (await response.json()) as { error: string };

  assert.equal(response.status, 404);
  assert.equal(data.error.includes("No weather data found"), true);

  await stopServer(server);
});

test("GET unknown route returns 404 with route hints", async () => {
  const pool: Queryable = {
    query: async () => ({ rowCount: 0, rows: [] }),
  };
  const server = createServer(pool);

  const port = await startOnRandomPort(server);
  const response = await fetch(`http://127.0.0.1:${port}/unknown`);
  const data = (await response.json()) as { error: string; routes: string[] };

  assert.equal(response.status, 404);
  assert.equal(data.error, "not found");
  assert.equal(Array.isArray(data.routes), true);
  assert.equal(data.routes.includes("GET /health"), true);

  await stopServer(server);
});
