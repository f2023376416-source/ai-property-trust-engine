# AI Story Animation Studio
## Project Status

Updated: 2026-08-22

## Executive Summary

The project is now a functional local MVP for turning a story prompt into an editable animated story project. It supports structured story planning, prompt-derived scene images, optional Hugging Face image generation, narration, WebVTT subtitles, CPU-based MP4 rendering, project persistence, project editing, and downloads.

The application is not yet a production SaaS or full text-to-video system. Its current design deliberately uses AI for story and image direction, then uses local Python rendering for reliable animation output.

## Completed

### Story and scene pipeline

- Prompt-to-structured story generation
- Story schema with title, style, duration, characters, and scenes
- Scene metadata for description, dialogue, emotion, and camera movement
- JSON story export
- Prompt-derived scene prompts for image generation
- Optional LLM story planning with strict JSON extraction and schema validation

### Image generation

- Local deterministic scene renderer using Pillow
- Scene-specific visual variation based on story and scene content
- Optional Hugging Face Inference API image generation
- Configurable model through `HF_IMAGE_MODEL`
- Token-based activation through `HF_TOKEN`
- Automatic local fallback when no token exists or remote generation fails

### Audio and subtitles

- Local narration generation using `pyttsx3`
- WebVTT subtitle generation with scene timing
- Subtitle and narration assets exposed in the frontend
- Narration muxed into final MP4 output when available
- Silent video fallback when narration cannot be generated

### Video rendering

- CPU-based Ken Burns animation from scene images
- Story-specific scene durations
- Bundled FFmpeg through `imageio-ffmpeg`
- Final MP4 generation from the submitted or edited story
- Downloadable MP4 output
- Optional HeyGen avatar-video provider with polling and MP4 download
- Production health endpoint and remote HF Space story-provider switch
- Docker and Docker Compose deployment package
- Hugging Face Space Docker/API package

### Frontend

- Next.js 14 App Router frontend
- Story prompt form
- Story generation action
- Asset generation action
- Video rendering action
- Scene image previews
- Subtitle link
- Narration audio preview
- MP4 download link
- Save project action
- Projects listing page
- Project detail page
- Editable title, style, scene duration, description, dialogue, emotion, and camera

### Persistence

- Local JSON project manifests stored in `data/projects/`
- Create, list, read, update, and delete project API operations
- Generated browser assets stored under ignored public runtime folders

### Validation

- Python test suite passes: `8 passed`
- Next.js production build passes
- TypeScript diagnostics pass
- Real narration WAV generated locally
- Real story-specific MP4 generated locally
- Final MP4 with narration muxed successfully

## Important Files

- `animation_engine/story_pipeline.py` — story assets, Hugging Face integration, narration, subtitles
- `animation_engine/render_video.py` — image motion, MP4 rendering, audio muxing
- `frontend/app/page.tsx` — main studio workflow
- `frontend/app/projects/page.tsx` — saved project listing
- `frontend/app/projects/[id]/page.tsx` — project editor and renderer
- `frontend/app/api/generate-story/route.ts` — story generation endpoint
- `frontend/app/api/generate-assets/route.ts` — image, subtitle, and narration endpoint
- `frontend/app/api/render-video/route.ts` — story-aware MP4 endpoint
- `frontend/app/api/projects/route.ts` — project create/list endpoint
- `frontend/app/api/projects/[id]/route.ts` — project read/update/delete endpoint
- `.env.example` — Hugging Face configuration example
- `requirements.txt` — Python dependencies
- `tests/` — regression tests

## Local Setup

From the repository root:

```powershell
$py = "C:\Users\HP\Downloads\ai-story-animation-studio\.venv\Scripts\python.exe"
& $py -m pip install -r requirements.txt
& $py -m pytest -q
```

Start the frontend:

```powershell
Set-Location frontend
npm install
npm run dev
```

Open the local app at `http://localhost:3000`.

Build for production:

```powershell
npm run build
```

## Optional Hugging Face Configuration

Copy `.env.example` to `.env.local` or configure the environment before starting the frontend:

```env
HF_TOKEN=your_huggingface_token
HF_IMAGE_MODEL=stabilityai/stable-diffusion-xl-base-1.0
```

Without `HF_TOKEN`, the project remains fully local and uses the deterministic Pillow scene generator.

## What Remains

### Priority 1: External AI verification

- Add a valid Hugging Face token
- Verify the selected image model is available to the account
- Test remote generation latency and rate limits
- Improve remote provider status and progress feedback
- Configure and verify the HeyGen provider with an avatar and voice ID

### Priority 2: Stronger story intelligence

- Use the optional validated Hugging Face LLM planner with a production token
- Improve character and scene generation quality from user prompts
- Add story length, genre, tone, and visual style controls
- Validate and repair model-generated story JSON

### Priority 3: Production asset management

- Add cleanup for old generated images, audio, and video files
- Add project asset references instead of storing only local URLs
- Move project data and assets to cloud storage for deployment
- Add database-backed persistence

### Priority 4: Audio and editing quality

- Add background music and sound-effect tracks
- Mix narration volume and music volume
- Add audio trimming and scene-level voice controls
- Improve voice selection and pronunciation controls
- Burn subtitles directly into video as an optional export mode

### Priority 5: Hosted deployment

- Create and deploy the Hugging Face Space
- Set `STORY_PROVIDER=remote` and connect the frontend to the Space URL
- Add production environment variables in the host secret manager
- Deploy the full Node/Python pipeline to Docker/VM, or refactor Vercel routes to remote workers
- Configure persistent storage and file size limits
- Confirm server execution limits are compatible with long-running HeyGen polling

### Deployment blockers requiring account access

- GitHub repository URL and authenticated GitHub push access
- Vercel account/project access and production environment variables
- Hugging Face Space URL and newly created token
- Optional HeyGen API key, avatar ID, and voice ID

### Priority 6: Product hardening

- Add authentication and user-specific projects
- Add project deletion controls in the UI
- Add loading progress and cancel actions
- Add API rate limiting and request validation
- Add end-to-end browser tests
- Improve responsive styling and accessibility
- Add error logging and monitoring

## Current Architecture

```text
Browser
  -> Next.js frontend
    -> Story and project API routes
      -> Python story pipeline
        -> Local Pillow renderer or optional Hugging Face image API
        -> pyttsx3 narration
        -> WebVTT subtitles
      -> Python video renderer
        -> bundled FFmpeg audio muxing
          -> downloadable MP4
```

## Bottom Line

The local MVP is complete and operational. Docker and Hugging Face deployment packages are prepared, but public deployment cannot be completed from this workspace without a GitHub destination, authenticated hosting accounts, and production secrets. Vercel should host the UI only after rendering and persistence move to remote services or a worker host.
