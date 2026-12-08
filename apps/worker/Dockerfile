FROM node:20-slim

RUN apt-get update && apt-get install -y \
    python3 python3-pip python3-venv ffmpeg curl \
    && curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp \
    && chmod a+rx /usr/local/bin/yt-dlp \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
COPY apps/worker/package*.json ./apps/worker/

RUN npm ci

COPY apps/worker ./apps/worker

RUN python3 -m venv /app/.venv \
    && /app/.venv/bin/pip install --no-cache-dir faster-whisper -i https://pypi.tuna.tsinghua.edu.cn/simple

ENV PYTHON_PATH=/app/.venv/bin/python
ENV PORT=3001
ENV NODE_ENV=production

EXPOSE 3001

WORKDIR /app/apps/worker
CMD ["npm", "start"]