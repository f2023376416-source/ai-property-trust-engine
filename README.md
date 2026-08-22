# AI Story Animation Studio

A lightweight, zero-training AI storytelling platform that turns a prompt into a short animated story using structured scene planning and CPU-based animation rendering.

## Current status

This repository now includes a working local MVP and deployment package:

- Scene schema generation and validation
- Story JSON export
- Python-based animation engine
- Prompt-derived scene keyframes with cinematic motion
- MP4 render output from the submitted story plan
- Optional local narration WAV generation with `pyttsx3`
- Optional Hugging Face image generation with deterministic local fallback
- Optional Hugging Face LLM story planning with validated JSON fallback
- Production health endpoint and remote HF Space story-provider switch
- Timed WebVTT subtitle generation
- Filesystem-backed project persistence
- Saved project detail pages with scene editing
- Downloadable MP4 renders with narration muxed into the final video
- Optional HeyGen avatar-video provider with job polling
- Next.js frontend scaffold
- Hugging Face-compatible backend stub
- Docker deployment package and Hugging Face Space API

## Architecture

Browser → Next.js frontend → Python story pipeline → scene/narration/subtitle assets → CPU animation → MP4 export

## Project structure

- `frontend/` — Next.js web app
- `hf-space/` — FastAPI-based backend placeholder for Hugging Face integration
- `animation_engine/` — Python rendering and scene logic
- `assets/` — music, SFX, and fonts
- `prompts/` — reusable AI prompts
- `examples/` — sample scene JSON and generated output
- `docs/` — project docs
- `tests/` — validation and regression tests
- `data/projects/` — local saved project manifests created at runtime
- `docs/DEPLOYMENT.md` — deployment architecture and production checklist
- `Dockerfile` / `docker-compose.yml` — container deployment for the complete local pipeline

## Quick start

1. Open the project root and activate the virtual environment:

   `c:/Users/HP/Downloads/ai-story-animation-studio/.venv/Scripts/python.exe`

2. Run the Python render demo:

   `python -m animation_engine.render_video`

3. Open the frontend:

   `cd frontend`
   `npm install`
   `npm run dev`

4. Build the frontend for production:

   `npm run build`

To enable model-generated stories and scene images, copy `.env.example` to `frontend/.env.local` and set `HF_TOKEN`. Configure `HF_TEXT_MODEL` for story planning and `HF_IMAGE_MODEL` for scene images. Without a token, the pipeline stays offline and uses validated local fallbacks. For a hosted story planner, set `STORY_PROVIDER=remote` and point `HF_SPACE_URL` at the Space URL.

For talking-avatar videos, set `VIDEO_PROVIDER=heygen`, `HEYGEN_API_KEY`, `HEYGEN_AVATAR_ID`, and `HEYGEN_VOICE_ID` in `frontend/.env.local`. The render endpoint submits the story dialogue to HeyGen, waits for the completed job, and returns the generated MP4. Keep `VIDEO_PROVIDER=local` for the offline storybook renderer.

For deployment, use `docs/DEPLOYMENT.md`. The full Python renderer and filesystem persistence are container/worker workloads; a Vercel-only deployment requires remote storage and a hosted render worker.

## Verified commands

The following commands were run successfully in this environment:

- `python -m pytest -q tests/test_animation_engine.py` → 2 passed
- `python -m pytest -q` → 8 passed
- `python -m animation_engine.render_video` → generated a real MP4 in `renders/demo_story.mp4`
- `cd frontend && npm install --no-fund --no-audit && npm run build` → Next.js production build succeeds
- `python animation_engine/story_pipeline.py --prompt "..." --assets-dir tmp/assets` → creates PNG, VTT, and narration assets
- `HF_TOKEN=... python animation_engine/story_pipeline.py --prompt "..." --assets-dir tmp/assets` → requests model-generated scene images with local fallback
- `HF_TOKEN=... python animation_engine/story_pipeline.py --prompt "..."` → requests an LLM-generated scene plan with local fallback

## Next roadmap

1. Add asset cleanup and cloud-backed project storage
2. Add a Google/Veo-compatible provider when an official API is available to the account
3. Deploy the frontend and hosted generation worker to Vercel and Hugging Face

## Notes

This is an MVP / foundation build, not a full commercial text-to-video system. It follows the "AI for direction, CPU for motion" strategy described in the roadmap.
