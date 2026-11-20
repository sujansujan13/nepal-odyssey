# ==============================================================================
# STAGE 1: TypeScript Build & Native Compilation (Monorepo Context)
# ==============================================================================
FROM node:22-alpine AS builder

WORKDIR /app

# Install native build tools (python3, make, g++) required by bcrypt C++ addon
RUN apk add --no-cache python3 make g++

# Enable pnpm via Corepack
RUN corepack enable && corepack prepare pnpm@11.15.0 --activate

# Copy workspace configuration and manifests
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json turbo.json* ./
COPY packages/ packages/
COPY apps/backend/ apps/backend/

# Install dependencies across workspace (with native build approval for bcrypt/esbuild)
RUN pnpm install --frozen-lockfile

# Compile shared packages, then compile backend
RUN pnpm --filter @starter/validations build
RUN pnpm --filter @starter/types build
RUN pnpm --filter backend build

# Deploy isolated production bundle with compiled native binaries
RUN pnpm --filter backend --prod --legacy deploy /app/deploy

# ==============================================================================
# STAGE 2: Minimal Production Runner (No Build Tools, Non-Root)
# ==============================================================================
FROM node:22-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

# Install curl for container health check probe
RUN apk add --no-cache curl

# Copy deployed standalone bundle and compiled dist from builder
COPY --from=builder /app/deploy ./
COPY --from=builder /app/apps/backend/dist ./dist

# Security: Run as non-privileged default 'node' user
USER node

# Expose backend API port
EXPOSE 5000

# Health check probe against the backend /health endpoint
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:5000/health || exit 1

# Start the Express production server
CMD ["node", "dist/server.js"]
