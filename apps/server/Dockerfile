# syntax=docker/dockerfile:1
# Build from the repo root: docker build -f apps/server/Dockerfile .
# Node 26 runs the TypeScript in src/ directly (type stripping), so there's no build step.
FROM node:26-alpine AS deps
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH COREPACK_ENABLE_DOWNLOAD_PROMPT=0
# Node 25 and later no longer ship corepack, so install it from npm first.
RUN npm install -g corepack@0.37.0 && corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/server/package.json apps/server/
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile --prod --filter @rupa/server

FROM node:26-alpine
WORKDIR /app/apps/server
ENV NODE_ENV=production PORT=3000 HOST=0.0.0.0
USER node
# The server's node_modules links into the root store, so both come along.
COPY --from=deps --chown=node:node /app/node_modules /app/node_modules
COPY --from=deps --chown=node:node /app/apps/server/node_modules ./node_modules
COPY --chown=node:node apps/server/package.json ./
COPY --chown=node:node apps/server/src ./src
EXPOSE 3000
CMD ["node", "src/index.ts"]
