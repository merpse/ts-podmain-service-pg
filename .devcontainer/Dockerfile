# This is a standard OCI image build file. Podman and Docker both consume it
# identically - there is nothing Podman-specific or Docker-specific about it.
#
# If your org mirrors base images through Nexus / Iron Bank, just swap the
# FROM line for the mirrored path, e.g.:
#   FROM nexus.yourcompany.com:5000/ironbank-proxy/opensource/node:20
#
FROM node:20-bookworm-slim

WORKDIR /workspace

# Install dev-time tooling globally so `npm run dev` works immediately
RUN npm install -g typescript ts-node-dev

# package.json is copied separately first so npm install layers are cached
# even when only source files change later.
COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]
