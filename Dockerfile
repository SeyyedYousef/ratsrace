# ============================================================================
# Stage 1: Build Client (Vite + PWA) & Bundle Server (esbuild ESM for Node 22)
# ============================================================================
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build && npm prune --omit=dev

# ============================================================================
# Stage 2: Hardened Production Runtime (Multi-Core Cluster + Native SQLite WAL)
# ============================================================================
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production \
    PORT=3000 \
    CLUSTER_WORKERS=auto \
    RATSRACE_DB_PATH=/app/data/ratsrace_production.sqlite

RUN mkdir -p /app/data && chown -R node:node /app

COPY --chown=node:node --from=builder /app/package.json ./package.json
COPY --chown=node:node --from=builder /app/node_modules ./node_modules
COPY --chown=node:node --from=builder /app/dist ./dist
COPY --chown=node:node --from=builder /app/dist-server ./dist-server

USER node
VOLUME ["/app/data"]
EXPOSE 3000

HEALTHCHECK --interval=20s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "dist-server/server.mjs"]
