"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = require("pg");
const server_1 = require("./server");
const PORT = Number(process.env.PORT) || 3000;
const PORT_RETRIES = Number(process.env.PORT_RETRIES) || 5;
const pool = new pg_1.Pool({
    host: process.env.PGHOST || "localhost",
    port: Number(process.env.PGPORT) || 5432,
    database: process.env.PGDATABASE || "weatherdb",
    user: process.env.PGUSER || "weatheruser",
    password: process.env.PGPASSWORD || "weatherpass",
});
const server = (0, server_1.createServer)(pool);
(0, server_1.startServerWithPortRetry)(server, PORT, PORT_RETRIES);
