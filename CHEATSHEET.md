# ts-podman-service-pg Cheat Sheet

Quick command reference for daily use.

## Execute

Create env file:

```bash
cp .devcontainer/.env.example .devcontainer/.env
```

Start database and pgAdmin only:

```bash
podman compose --env-file .devcontainer/.env up -d db pgadmin
# or
docker compose --env-file .devcontainer/.env up -d db pgadmin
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
podman compose --env-file .devcontainer/.env logs -f db pgadmin
# or
docker compose --env-file .devcontainer/.env logs -f db pgadmin
```

Dev Container startup check (same compose files as VS Code Dev Containers):

```bash
docker compose -f docker-compose.yml -f .devcontainer/docker-compose.devcontainer.yml up -d
docker compose -f docker-compose.yml -f .devcontainer/docker-compose.devcontainer.yml ps
docker compose -f docker-compose.yml -f .devcontainer/docker-compose.devcontainer.yml logs --no-color --tail=200
docker compose -f docker-compose.yml -f .devcontainer/docker-compose.devcontainer.yml config
```

Common port conflict checks:

```bash
lsof -nP -iTCP:3000 -sTCP:LISTEN
lsof -nP -iTCP:5050 -sTCP:LISTEN
lsof -nP -iTCP:5432 -sTCP:LISTEN
lsof -nP -iTCP:5433 -sTCP:LISTEN
```

Reset this stack when devcontainer startup is stuck:

```bash
docker compose -f docker-compose.yml -f .devcontainer/docker-compose.devcontainer.yml down -v
docker compose -f docker-compose.yml -f .devcontainer/docker-compose.devcontainer.yml up -d --build
```

Read Remote-Containers logfile:

```bash
LATEST_LOG=$(ls -t "$HOME/Library/Application Support/Code/logs"/*/window*/exthost/ms-vscode-remote.remote-containers/remoteContainers-*.log | head -n 1)
echo "$LATEST_LOG"
tail -n 200 "$LATEST_LOG"
grep -Ei "error|failed|bind: address already in use|port is already allocated|ECONNREFUSED|timed out" "$LATEST_LOG"
```

Watch log while retrying Reopen in Container:

```bash
tail -f "$LATEST_LOG"
```

Stop stuck local Node processes:

```bash
# first try in same terminal
# Ctrl + C

# stop Node test runner started by npm test
pkill -f "node --test"

# stop ts-node-dev started by npm run dev
pkill -f "ts-node-dev"

# stop compiled app started with node dist/index.js
pkill -f "node dist/index.js"

# inspect first, then kill specific PID
ps aux | grep -E "[n]ode|[t]s-node-dev"
kill <PID>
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
