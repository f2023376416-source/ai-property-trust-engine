<<<<<<< HEAD
# AI Story Animation Studio

A lightweight, zero-training AI storytelling platform that turns a prompt into a short animated story using structured scene planning and CPU-based animation rendering.

## Current status

This repository now includes a working local MVP and deployment package:


## Architecture

Browser → Next.js frontend → Python story pipeline → scene/narration/subtitle assets → CPU animation → MP4 export

## Project structure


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


## Next roadmap

1. Add asset cleanup and cloud-backed project storage
2. Add a Google/Veo-compatible provider when an official API is available to the account
3. Deploy the frontend and hosted generation worker to Vercel and Hugging Face

## Notes

=======
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
>>>>>>> origin/main
