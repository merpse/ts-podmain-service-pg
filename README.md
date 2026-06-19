# ts-podman-service

A minimal TypeScript HTTP service set up three different ways: through the
VSCode Dev Containers extension, through Podman directly with no editor
involvement, and through compose. Pick whichever fits how you actually work.

Routes once running: `GET /health`, `GET /hello`

---

## Option 1 — VSCode Dev Containers extension, pointed at Podman

The extension assumes a binary called `docker` exists. Point it at Podman
explicitly instead of relying on a system alias:

1. Open this folder in VSCode.
2. Settings (`Ctrl+,`) -> search `dev.containers.dockerPath` -> set it to
   `podman`.
3. `Ctrl+Shift+P` -> "Dev Containers: Reopen in Container".
4. Once attached, open a terminal *inside* the container and run:
   ```
   npm run dev
   ```
5. From your host: `curl http://localhost:3000/health`

VSCode reads `.devcontainer/devcontainer.json`, builds the image from
`.devcontainer/Dockerfile` using Podman, and attaches its remote server
inside the resulting container.

## Option 2 — No editor at all, plain Podman

This is the option that matches how you already work. The devcontainer
folder is just an OCI build context; nothing stops you using it directly:

```bash
cd ts-podman-service

podman build -t ts-podman-service -f .devcontainer/Dockerfile .

podman run -it --rm \
  -v "$PWD":/workspace:Z \
  -p 3000:3000 \
  ts-podman-service
```

(The `:Z` suffix on the volume mount is for SELinux-enforcing hosts, e.g.
RHEL/Fedora — harmless to leave on, drop it if you're not on SELinux.)

Then from another terminal:
```bash
curl http://localhost:3000/health
```

## Option 3 — Compose, via Podman

```bash
podman compose up --build
# or, if using the standalone tool:
podman-compose up --build
```

Same result as Option 2, just declarative. `docker-compose.yml` is a file
*format*, not a Docker-exclusive feature — Podman reads it the same way.

---

## Swapping in a Nexus-mirrored base image

`.devcontainer/Dockerfile` currently starts from the public `node:20-bookworm-slim`
image. To pull from your org's Nexus mirror instead, change the `FROM` line:

```dockerfile
FROM nexus.yourcompany.com:5000/ironbank-proxy/opensource/node:20
```

Make sure you've logged in first if the repo requires auth:

```bash
podman login nexus.yourcompany.com:5000
```

Nothing else in the project needs to change — the rest of the build is
identical regardless of where the base image came from.

---

## Where npm fits in

npm only manages the JS/TS dependencies and scripts (`build`, `dev`,
`start`) — it has nothing to do with Podman, the registry, or the
devcontainer. It's there because the service is written in TypeScript;
swap the language and npm disappears from the picture entirely.

| Command         | What it does                                      |
|-----------------|----------------------------------------------------|
| `npm install`   | installs `typescript`, `ts-node-dev`, `@types/node` |
| `npm run dev`   | runs the service directly from `.ts` source, with auto-restart |
| `npm run build` | compiles `src/*.ts` to `dist/*.js` via `tsc`       |
| `npm start`     | runs the compiled output (`dist/index.js`)         |
