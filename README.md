# ts-podman-service-pg

TypeScript service with PostgreSQL and pgAdmin via Docker Compose

## Services

- **App**: http://localhost:3000
- **pgAdmin**: http://localhost:5050 (admin@example.com / admin123)
- **PostgreSQL**: localhost:5432

## Quick Start

### Option 1: Docker Compose (recommended)

```bash
docker compose up --build
```

### Option 2: Local dev + Compose services

```bash
docker compose up postgres pgadmin
npm install
npm run dev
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
