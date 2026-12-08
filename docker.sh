#!/usr/bin/env bash
set -euo pipefail

echo "==> Создаю Dockerfile для веб-приложения (Next.js)..."
cat > apps/web/Dockerfile <<'EOF'
# ==========================================
# Stage 1: Dependencies
# ==========================================
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
# Using npm ci for reproducible builds
RUN npm ci

# ==========================================
# Stage 2: Builder
# ==========================================
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Disable Next.js telemetry during build
ENV NEXT_TELEMETRY_DISABLED 1

RUN npm run build

# ==========================================
# Stage 3: Runner
# ==========================================
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

# Create a non-root user for security
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy the standalone build output
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000
ENV PORT 3000

CMD ["node", "server.js"]
EOF

echo "==> Создаю Dockerfile для воркера (Node.js + Python + yt-dlp)..."
cat > apps/worker/Dockerfile <<'EOF'
FROM node:20-slim

# Install system dependencies required for yt-dlp and faster-whisper
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    python3-venv \
    ffmpeg \
    curl \
    && curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp \
    && chmod a+rx /usr/local/bin/yt-dlp \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy package files and install Node dependencies
COPY package*.json ./
RUN npm ci

# Copy the rest of the worker source code
COPY . .

# Set up Python virtual environment and install faster-whisper
RUN python3 -m venv /app/.venv \
    && /app/.venv/bin/pip install --no-cache-dir faster-whisper

# Environment variables
ENV PYTHON_PATH=/app/.venv/bin/python
ENV PORT=3001
ENV NODE_ENV=production

# Expose the worker port
EXPOSE 3001

# Start the worker (assuming you have a start script in package.json)
CMD ["npm", "start"]
EOF

echo "==> Создаю .dockerignore в корне..."
cat > .dockerignore <<'EOF'
node_modules
npm-debug.log
.next
.git
.gitignore
.env
.env.local
.venv
__pycache__
*.pyc
.DS_Store
README.md
EOF

echo "==> Готово! Файлы Docker созданы."