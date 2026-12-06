Вот английская версия в одном блоке кода. Нажмите кнопку копирования в углу блока, и текст скопируется целиком.

````markdown
# ShortVideo Script AI

A service for analyzing short-form videos (TikTok, Instagram Reels, YouTube Shorts) and generating ready-to-use scripts based on speech transcription.

The project is a monorepo split into a web client and a background worker that handles the heavy lifting: downloading, transcribing, and analyzing videos.

## Features

- **Virality score:** 1–100 rating with reasoning (hook, pacing, emotion, usefulness).
- **Structure breakdown:** Extracts the hook and logical blocks from the original video.
- **Script generation:** Produces a new, original script using the reference video's structure.
- **Recommendations:** Improvement tips ("instead of X, say Y") and alternative hook variants.
- **Target audience:** Identifies who the content is intended for.

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React, Tailwind CSS, TypeScript.
- **Backend (Worker):** Node.js, Express, TypeScript.
- **Transcription:** yt-dlp (download), faster-whisper (local speech recognition).
- **LLM:** DeepSeek / Qwen / any OpenAI-compatible API.
- **Architecture:** Clean architecture (Controllers -> Services -> Repositories) with constructor-based dependency injection.

## Project Structure

```text
.
├── apps/
│   ├── web/              # Next.js frontend
│   └── worker/           # Express worker (yt-dlp + Whisper + LLM)
├── packages/
│   └── shared/           # Shared TypeScript interfaces
├── .env.example          # Environment variables template
└── package.json          # Root package.json (npm workspaces)
```

## Getting Started

### Prerequisites

- Node.js (v20+)
- Python (3.10+)
- ffmpeg and yt-dlp (`brew install yt-dlp ffmpeg` or `apt install yt-dlp ffmpeg`)
- faster-whisper (`pip install faster-whisper`)

### Install Dependencies

```bash
npm install
```

### Configure Environment

Create a `.env` file in the project root based on `.env.example`:

```env
LLM_BASE_URL=https://api.deepseek.com
LLM_API_KEY=sk-your_key_here
LLM_MODEL=deepseek-chat
WORKER_URL=http://localhost:3001
```

### Set Up Python Environment for the Worker

```bash
cd apps/worker
python3 -m venv .venv
source .venv/bin/activate
pip install faster-whisper
```

The Python path for the virtual environment is configured in `apps/worker/src/config.ts`.

### Run

Open two terminals:

**Terminal 1 (Worker):**

```bash
npm run dev:worker
```

**Terminal 2 (Web):**

```bash
npm run dev:web
```

The app will be available at http://localhost:3000

## Deployment

### Frontend (Vercel)

1. Push the repository to GitHub.
2. Import the project into Vercel.
3. Set the root directory to `apps/web`.
4. Add the environment variable `WORKER_URL` pointing to your deployed worker URL.
5. Deploy.

### Worker (Railway / Render / Fly.io)

The worker requires ffmpeg, yt-dlp, and Python with faster-whisper. Most serverless platforms cannot run it, so use a container-based host.

1. Create a `Dockerfile` in `apps/worker` (example below).
2. Deploy to Railway, Render, or Fly.io with the worker directory as the build context.
3. Set environment variables: `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`, `PORT`.
4. Copy the public URL and set it as `WORKER_URL` in the frontend environment.

Example Dockerfile for the worker:

```dockerfile
FROM node:20-slim

RUN apt-get update && apt-get install -y \
    python3 python3-pip python3-venv ffmpeg curl \
    && curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp \
    && chmod a+rx /usr/local/bin/yt-dlp \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN python3 -m venv /app/.venv \
    && /app/.venv/bin/pip install --no-cache-dir faster-whisper

ENV PYTHON_PATH=/app/.venv/bin/python
ENV PORT=3001

CMD ["npm", "start"]
```

> **Note:** On the first run, the worker will download the Whisper model (~500 MB). Make sure the host has enough disk space and a persistent volume if you want to avoid re-downloading on every restart.

## Limitations

- The service analyzes only videos that contain speech. Videos without a voice track return a `422` error.
- Transcription runs locally with faster-whisper; CPU inference is slow for long videos.
- TikTok and Instagram frequently change their anti-scraping measures, so yt-dlp may break without warning. Keep it updated.
- Video links from TikTok/Reels expire within hours, so analysis must happen immediately after the user submits the URL.

## License

MIT
````