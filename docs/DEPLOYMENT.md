# Deployment Guide

## Recommended deployment

The complete current pipeline requires Node.js, Python, writable storage, and long-running video work. Deploy it as the root Docker service or on a VM/container host.

```powershell
docker compose up --build
```

Open `http://localhost:3000`. Create `frontend/.env.local` from `.env.example` before running Compose. The named volumes preserve project manifests, generated assets, and renders across restarts.

## Hugging Face Space

The `hf-space/` service includes a Dockerfile and exposes:

- `GET /health`
- `GET /config`
- `POST /generate` with `{ "prompt": "..." }`

Build and run it with:

```powershell
docker build -f hf-space/Dockerfile -t ai-story-animation-hf .
docker run -p 7860:7860 -e HF_TOKEN=your_token ai-story-animation-hf
```

In a hosted Space, configure `HF_TOKEN`, `HF_TEXT_MODEL`, and `HF_IMAGE_MODEL` as Space secrets or variables. Never commit credentials.

## Vercel

The current local API routes spawn Python, write files, and render video. That is suitable for Docker or a worker host, but not directly for Vercel serverless functions. A Vercel deployment should use this architecture:

```text
Vercel Next.js UI
  -> hosted API / Hugging Face Space
    -> LLM, image model, narration, render worker
      -> object storage and database
```

Before deploying to Vercel, replace local JSON persistence with a database, replace local files with object storage, and return asynchronous render job IDs instead of waiting inside one request.

## Provider configuration

```env
HF_TOKEN=
HF_TEXT_MODEL=Qwen/Qwen2.5-7B-Instruct
HF_IMAGE_MODEL=stabilityai/stable-diffusion-xl-base-1.0
STORY_PROVIDER=local
HF_SPACE_URL=
VIDEO_PROVIDER=local
HEYGEN_API_KEY=
HEYGEN_AVATAR_ID=
HEYGEN_VOICE_ID=
```

Set `VIDEO_PROVIDER=heygen` only after adding valid HeyGen credentials and IDs. Revoke any credential that was previously exposed in a repository or chat.

Set `STORY_PROVIDER=remote` and `HF_SPACE_URL=https://your-space.hf.space` to route story planning through the hosted Space. Keep `STORY_PROVIDER=local` for the local Python planner.

## Production checklist

1. Put all secrets in the host secret manager.
2. Add authentication and per-user project ownership.
3. Move projects and generated media to durable database/object storage.
4. Add a queue and worker for image/video generation.
5. Add rate limits, request validation, file limits, cleanup, logging, and monitoring.
6. Configure HTTPS, backups, health checks, and error alerts.
