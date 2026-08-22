from __future__ import annotations

import os
import sys
from pathlib import Path

from fastapi import FastAPI
from pydantic import BaseModel

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from animation_engine.story_pipeline import build_story_from_prompt

app = FastAPI(title="AI Story Animation Studio HF Space")


class StoryRequest(BaseModel):
    prompt: str


@app.post("/generate")
def generate(request: StoryRequest) -> dict:
    prompt = request.prompt.strip()
    if not prompt:
        return {"error": "Prompt cannot be empty."}
    return {"story": build_story_from_prompt(prompt)}


@app.get("/config")
def config() -> dict:
    return {"status": "ready", "image_model": os.getenv("HF_IMAGE_MODEL", "stabilityai/stable-diffusion-xl-base-1.0")}


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "ai-story-animation-studio"}


@app.get("/")
def root() -> dict:
    return {"message": "AI Story Animation Studio backend is running."}
