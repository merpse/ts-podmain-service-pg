# ts-podman-service-pg-pg

TypeScript service with PostgreSQL and pgAdmin using Docker Compose or Podman Compose

Quick reference: see [CHEATSHEET.md](CHEATSHEET.md) for execution, troubleshooting, shutdown, and git commands.

## Services

- **App**: http://localhost:3000
- **pgAdmin**: http://localhost:5050 (admin@example.com / admin123)
- **PostgreSQL**: localhost:5432 (or custom via `POSTGRES_HOST_PORT`)

Note: if app port `3000` is already in use, the service now automatically retries on the next port (`3001`, `3002`, etc.).

## .env Setup (recommended)

1. Create your local env file:

```bash
cp .devcontainer/.env.example .devcontainer/.env
```

2. Keep defaults if your local PostgreSQL already uses `5432` (the project defaults to `5433` in `.devcontainer/.env.example`).
3. Edit `.devcontainer/.env` when you want different ports or credentials.
4. Optional: set `PORT_RETRIES` to control how many fallback ports are tried when `PORT` is busy (default: `5`).

Notes:

- Use `--env-file .devcontainer/.env` with Compose commands in this repo.
- `.devcontainer/.env` is git-ignored so your local settings stay local.

## Quick Start

### Option 1: Docker Compose (full stack)

```bash
docker compose up --build
```

### Option 2: Podman Compose (full stack)

```bash
podman compose up --build
```

If your Podman setup uses the separate binary:

```bash
podman-compose up --build
```

### Option 3: Local dev + Docker Compose services

```bash
cp .devcontainer/.env.example .devcontainer/.env
docker compose --env-file .devcontainer/.env up postgres pgadmin
npm install
set -a; source .devcontainer/.env; set +a; npm run dev
```

### Option 4: Local dev + Podman Compose services

```bash
cp .devcontainer/.env.example .devcontainer/.env
podman compose --env-file .devcontainer/.env up postgres pgadmin
npm install
set -a; source .devcontainer/.env; set +a; npm run dev
```

Or:

```bash
cp .devcontainer/.env.example .devcontainer/.env
podman-compose --env-file .devcontainer/.env up postgres pgadmin
npm install
set -a; source .devcontainer/.env; set +a; npm run dev
```

## Image Build Practice (Docker and Podman)

Build the app image directly from the same Dockerfile used by Compose:

```bash
docker build -f .devcontainer/Dockerfile -t ts-podman-service-pg:dev .
podman build -f .devcontainer/Dockerfile -t ts-podman-service-pg:dev .
```

## Run Modes For Learning

Use these when you want to practice both approaches:

1. App inside a container (full stack): `docker compose up --build` or `podman compose up --build`
2. App outside containers (host or Dev Container), database services inside containers
3. Database-only containers (postgres + pgAdmin) while app is stopped

### C) Database-only mode (for schema and data work)

Use this mode when you want to work directly on the database without running the app service.

Start DB tools only:

```bash
cp .devcontainer/.env.example .devcontainer/.env
docker compose --env-file .devcontainer/.env up -d postgres pgadmin
# or
podman compose --env-file .devcontainer/.env up -d postgres pgadmin
```

Confirm DB containers are up:

```bash
docker compose ps
# or
podman compose ps
```

Open pgAdmin at http://localhost:5050 and continue database development.

Optional: stop only DB tools when done:

```bash
docker compose stop postgres pgadmin
# or
podman compose stop postgres pgadmin
```

### A) VS Code Dev Container + containerized services

This mode lets you develop in the Microsoft Dev Container while Postgres and pgAdmin run as services.

1. Start only service containers (do not start `app`):

```bash
cp .devcontainer/.env.example .devcontainer/.env
docker compose --env-file .devcontainer/.env up -d postgres pgadmin
# or
podman compose --env-file .devcontainer/.env up -d postgres pgadmin
```

2. In VS Code, run: `Dev Containers: Reopen in Container`
3. Inside the Dev Container terminal, run:

```bash
npm install
set -a; source .devcontainer/.env; set +a; npm run dev
```

4. Verify:

```bash
curl http://localhost:3000/health
curl http://localhost:3000/weather
```

### B) Local host app + containerized services

This mode runs Node.js directly on your machine while Postgres and pgAdmin stay containerized.

1. Start only service containers:

```bash
cp .devcontainer/.env.example .devcontainer/.env
docker compose --env-file .devcontainer/.env up -d postgres pgadmin
# or
podman compose --env-file .devcontainer/.env up -d postgres pgadmin
```

2. Run app on host:

```bash
npm install
set -a; source .devcontainer/.env; set +a; npm run dev
```

3. Verify:

```bash
curl http://localhost:3000/health
curl http://localhost:3000/weather/Manila
```

### Check what is running where

Containers running (Docker):

```bash
docker compose ps
```

Containers running (Podman):

```bash
podman compose ps
```

If only `postgres` and `pgadmin` are up, and `curl http://localhost:3000/health` works after `npm run dev`, your app is running outside the compose app container.

### If port 5432 is already in use

If you see `bind: address already in use` for `:5432`, keep your local PostgreSQL running and start the containerized PostgreSQL on another host port (example: `5433`).

In this repo, `.devcontainer/.env.example` already uses `5433` to avoid this conflict by default.

Start services on custom host port:

```bash
POSTGRES_HOST_PORT=5433 docker compose --env-file .devcontainer/.env up -d postgres pgadmin
# or
POSTGRES_HOST_PORT=5433 podman compose --env-file .devcontainer/.env up -d postgres pgadmin
```

Run app locally against that port:

```bash
PGPORT=5433 npm run dev
```

Verify:

```bash
curl http://localhost:3000/health
```

Equivalent with `.devcontainer/.env` (no inline variables):

```bash
cp .devcontainer/.env.example .devcontainer/.env
docker compose --env-file .devcontainer/.env up -d postgres pgadmin
set -a; source .devcontainer/.env; set +a; npm run dev
```

### Stop services

```bash
docker compose down
# or
podman compose down
```

## Stop and Cleanup Commands

Use these when you want to stop containers quickly.

Project only (recommended):

```bash
docker compose --env-file .devcontainer/.env down
# or
podman compose --env-file .devcontainer/.env down
```

Project services only (keep containers):

```bash
docker compose --env-file .devcontainer/.env stop
# or
podman compose --env-file .devcontainer/.env stop
```

Everything running in Podman on your machine:

```bash
podman stop -a
```

Remove all Podman containers (running and stopped):

```bash
podman rm -af
```

Check what is still running:

```bash
podman ps
docker ps
```

## API Routes

- `GET /health` — check app + database connection
- `GET /hello` — simple greeting
- `GET /weather` — list all weather observations
- `GET /weather/:city` — get latest weather for a city (e.g., `/weather/Manila`)

### Test Examples

```bash
curl http://localhost:3000/health
curl http://localhost:3000/weather
curl http://localhost:3000/weather/Manila
```

## pgAdmin Access

1. Open http://localhost:5050
2. Login: admin@example.com / admin123
3. Add a server:
   - Host: `postgres`
   - Port: `5432`
   - Username: `weatheruser`
   - Password: `weatherpass`
   - Database: `weatherdb`

## Development

- `npm run build` — compile TypeScript to JavaScript
- `npm start` — run the compiled app
- `npm run dev` — run in watch mode with ts-node-dev
- `docker compose up --build` — run full stack with database
- `podman compose up --build` — run full stack with database using Podman

## Command Cheat Sheet

### 1) Execute (daily run)

Prepare env file:

```bash
cp .devcontainer/.env.example .devcontainer/.env
```

Start DB tools only (recommended for local app run):

```bash
podman compose --env-file .devcontainer/.env up -d postgres pgadmin
# or
docker compose --env-file .devcontainer/.env up -d postgres pgadmin
```

Run app on host:

```bash
set -a; source .devcontainer/.env; set +a; npm run dev
```

Quick health checks:

```bash
curl -sS -i http://localhost:3000/health
curl -sS -i http://localhost:3000/weather
```

Build check:

```bash
npm run build
```

### 2) Troubleshooting

Check running containers:

```bash
podman ps -a
docker ps -a
```

Check ports in use:

```bash
lsof -nP -iTCP:3000 -sTCP:LISTEN
lsof -nP -iTCP:5432 -sTCP:LISTEN
lsof -nP -iTCP:5433 -sTCP:LISTEN
```

If Podman is not ready on macOS:

```bash
podman machine start
podman info
```

If app port is busy (`EADDRINUSE`):

```bash
podman rm -f ts-podman-service-pg-app-1 2>/dev/null || true
```

Check logs:

```bash
podman compose --env-file .devcontainer/.env logs -f postgres pgadmin
# or
docker compose --env-file .devcontainer/.env logs -f postgres pgadmin
```

### 3) Shutdown and Cleanup

Stop project services only:

```bash
podman compose --env-file .devcontainer/.env stop
# or
docker compose --env-file .devcontainer/.env stop
```

Stop and remove project containers + network:

```bash
podman compose --env-file .devcontainer/.env down
# or
docker compose --env-file .devcontainer/.env down
```

Stop everything running in Podman:

```bash
podman stop -a
```

Remove all Podman containers (destructive):

```bash
podman rm -af
```

### 4) Git Push (main)

Set remote to your repository:

```bash
git remote add origin https://github.com/merpse/ts-podmain-service-pg.git
```

If origin already exists, replace it:

```bash
git remote set-url origin https://github.com/merpse/ts-podmain-service-pg.git
```

Commit and push:

```bash
git add .
git commit -m "Initial project setup"
git push -u origin main
```
