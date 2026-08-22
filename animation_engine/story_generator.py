from __future__ import annotations

import json
import re
from typing import Any


def normalize_title(prompt: str) -> str:
    cleaned = re.sub(r"\s+", " ", prompt).strip()
    if not cleaned:
        return "Untitled Story"
    tokens = [part for part in cleaned.split() if part]
    title_tokens = tokens[:6]
    return " ".join(title_tokens).title()


def generate_story_from_prompt(prompt: str) -> dict[str, Any]:
    cleaned_prompt = (prompt or "").strip()
    if not cleaned_prompt:
        raise ValueError("Prompt cannot be empty.")

    title = normalize_title(cleaned_prompt)
    story = {
        "title": f"{title} Adventure",
        "style": "3D animated storybook",
        "duration": 20,
        "characters": [
            {"name": "Ali", "description": "12-year-old boy with a curious expression and a blue hoodie."},
            {"name": "Rafiq", "description": "small magical robot with glowing eyes and a silver body."},
        ],
        "scenes": [
            {
                "id": 1,
                "duration": 5,
                "description": "Ali notices a glowing robot hidden in a quiet corner of Lahore.",
                "camera": "slow_zoom_in",
                "emotion": "curiosity",
                "dialogue": "What is this place?",
            },
            {
                "id": 2,
                "duration": 5,
                "description": "The robot leads Ali through a moonlit market filled with warm lantern light.",
                "camera": "pan_right",
                "emotion": "wonder",
                "dialogue": "Follow me, Ali.",
            },
            {
                "id": 3,
                "duration": 5,
                "description": "Together they discover a shared purpose and a joyful moment of friendship.",
                "camera": "slow_zoom_out",
                "emotion": "joy",
                "dialogue": "We can help each other.",
            },
            {
                "id": 4,
                "duration": 5,
                "description": "A bright dawn reveals a hopeful future for their adventure.",
                "camera": "cross_dissolve",
                "emotion": "hope",
                "dialogue": "Our adventure is only beginning.",
            },
        ],
    }
    return story


def save_story_json(prompt: str, output_path: str) -> str:
    story = generate_story_from_prompt(prompt)
    path = output_path
    with open(path, "w", encoding="utf-8") as handle:
        json.dump(story, handle, indent=2)
    return path
