import { Pool } from "pg";
import { createServer, startServerWithPortRetry } from "./server";

const PORT = Number(process.env.PORT) || 3000;
const PORT_RETRIES = Number(process.env.PORT_RETRIES) || 5;

const pool = new Pool({
  host: process.env.PGHOST || "localhost",
  port: Number(process.env.PGPORT) || 5432,
  database: process.env.PGDATABASE || "weatherdb",
  user: process.env.PGUSER || "weatheruser",
  password: process.env.PGPASSWORD || "weatherpass",
});

const server = createServer(pool);
startServerWithPortRetry(server, PORT, PORT_RETRIES);
