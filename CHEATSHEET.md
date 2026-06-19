# ts-podman-service-pg Cheat Sheet

Quick command reference for daily use.

## Execute

Create env file:

```bash
cp .devcontainer/.env.example .devcontainer/.env
```

Start database and pgAdmin only:

```bash
podman compose --env-file .devcontainer/.env up -d postgres pgadmin
# or
docker compose --env-file .devcontainer/.env up -d postgres pgadmin
```

Run app on host:

```bash
set -a; source .devcontainer/.env; set +a; npm run dev
```

Health checks:

```bash
curl -sS -i http://localhost:3000/health
curl -sS -i http://localhost:3000/weather
```

Build check:

```bash
npm run build
```

## Troubleshoot

List containers:

```bash
podman ps -a
docker ps -a
```

Check port usage:

```bash
lsof -nP -iTCP:3000 -sTCP:LISTEN
lsof -nP -iTCP:5432 -sTCP:LISTEN
lsof -nP -iTCP:5433 -sTCP:LISTEN
```

Ensure Podman machine is running (macOS):

```bash
podman machine start
podman info
```

If app port is busy:

```bash
podman rm -f ts-podman-service-pg-app-1 2>/dev/null || true
```

Tail service logs:

```bash
podman compose --env-file .devcontainer/.env logs -f postgres pgadmin
# or
docker compose --env-file .devcontainer/.env logs -f postgres pgadmin
```

## Shutdown and Cleanup

Stop project services (keep containers):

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

Stop everything in Podman:

```bash
podman stop -a
```

Remove all Podman containers (destructive):

```bash
podman rm -af
```

## Git Push

Set remote:

```bash
git remote add origin https://github.com/merpse/ts-podmain-service-pg.git
```

If origin exists, update it:

```bash
git remote set-url origin https://github.com/merpse/ts-podmain-service-pg.git
```

Commit and push main:

```bash
git add .
git commit -m "Initial project setup"
git push -u origin main
```
