from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import textwrap
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

from PIL import Image, ImageDraw


DEFAULT_HF_IMAGE_MODEL = "stabilityai/stable-diffusion-xl-base-1.0"
DEFAULT_HF_TEXT_MODEL = "Qwen/Qwen2.5-7B-Instruct"


def normalize_title(prompt: str) -> str:
    cleaned = re.sub(r"\s+", " ", prompt).strip()
    if not cleaned:
        return "Untitled Story"
    words = [part for part in cleaned.split() if part][:6]
    return " ".join(words).title()


def _fallback_story_from_prompt(prompt: str) -> dict[str, Any]:
    cleaned_prompt = (prompt or "").strip()
    if not cleaned_prompt:
        raise ValueError("Prompt cannot be empty.")

    title = normalize_title(cleaned_prompt)
    return {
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
                "description": "Ali notices a glowing robot hidden in a quiet corner of the story world.",
                "camera": "slow_zoom_in",
                "emotion": "curiosity",
                "dialogue": "What is this place?",
            },
            {
                "id": 2,
                "duration": 5,
                "description": "The robot leads Ali through a moonlit street full of lantern light and wonder.",
                "camera": "pan_right",
                "emotion": "wonder",
                "dialogue": "Follow me, Ali.",
            },
            {
                "id": 3,
                "duration": 5,
                "description": "Together they discover a shared purpose and a joyful moment of trust.",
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


def validate_story(story: dict[str, Any]) -> dict[str, Any]:
    required = {"title", "style", "duration", "characters", "scenes"}
    if not required.issubset(story):
        raise ValueError("AI story is missing required top-level fields.")
    if not isinstance(story["characters"], list) or not story["characters"]:
        raise ValueError("AI story must contain characters.")
    if not isinstance(story["scenes"], list) or not story["scenes"]:
        raise ValueError("AI story must contain scenes.")

    normalized_scenes = []
    for index, scene in enumerate(story["scenes"], start=1):
        required_scene = {"description", "camera", "emotion", "dialogue"}
        if not required_scene.issubset(scene):
            raise ValueError("AI story scene is missing required fields.")
        normalized_scenes.append({
            "id": index,
            "duration": max(2, min(12, float(scene.get("duration", 5)))),
            "description": str(scene["description"]).strip(),
            "camera": str(scene["camera"]).strip(),
            "emotion": str(scene["emotion"]).strip(),
            "dialogue": str(scene["dialogue"]).strip(),
        })
    story["scenes"] = normalized_scenes
    story["duration"] = sum(scene["duration"] for scene in normalized_scenes)
    return story


def _extract_json(text: str) -> dict[str, Any]:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", cleaned, flags=re.IGNORECASE).strip()
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start < 0 or end <= start:
        raise ValueError("AI response did not contain JSON.")
    return json.loads(cleaned[start:end + 1])


def _generate_remote_story(prompt: str) -> dict[str, Any] | None:
    token = os.getenv("HF_TOKEN", "").strip()
    if not token:
        return None
    model = os.getenv("HF_TEXT_MODEL", DEFAULT_HF_TEXT_MODEL).strip() or DEFAULT_HF_TEXT_MODEL
    instruction = (
        "Create a short animated story plan as JSON only. Use this exact schema: "
        '{"title":"string","style":"string","characters":[{"name":"string","description":"string"}],'
        '"scenes":[{"duration":5,"description":"string","camera":"string","emotion":"string","dialogue":"string"}]} '
        "Use 4 to 6 scenes, recurring characters, specific visual locations, and concise spoken dialogue. "
        f"Story idea: {prompt}"
    )
    request = urllib.request.Request(
        f"https://api-inference.huggingface.co/models/{model}",
        data=json.dumps({"inputs": instruction, "parameters": {"max_new_tokens": 1400, "return_full_text": False}, "options": {"wait_for_model": True}}).encode("utf-8"),
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=180) as response:
            payload = json.loads(response.read().decode("utf-8"))
        generated = payload[0].get("generated_text", "") if isinstance(payload, list) else payload.get("generated_text", "")
        return validate_story(_extract_json(generated))
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, OSError, ValueError, KeyError, json.JSONDecodeError):
        return None


def build_story_from_prompt(prompt: str) -> dict[str, Any]:
    cleaned_prompt = (prompt or "").strip()
    if not cleaned_prompt:
        raise ValueError("Prompt cannot be empty.")
    return _generate_remote_story(cleaned_prompt) or _fallback_story_from_prompt(cleaned_prompt)


def _scene_prompt(story: dict[str, Any], scene: dict[str, Any]) -> str:
    characters = ", ".join(character["description"] for character in story.get("characters", []))
    return (
        f"A cinematic {story.get('style', 'animated storybook')} scene. "
        f"Characters: {characters}. Scene: {scene['description']}. "
        f"Mood: {scene['emotion']}. Camera: {scene['camera']}. "
        "High detail, consistent characters, widescreen composition, no text, no subtitles."
    )


def _generate_remote_scene_image(prompt: str, output_path: Path) -> bool:
    token = os.getenv("HF_TOKEN", "").strip()
    if not token:
        return False

    model = os.getenv("HF_IMAGE_MODEL", DEFAULT_HF_IMAGE_MODEL).strip() or DEFAULT_HF_IMAGE_MODEL
    endpoint = f"https://api-inference.huggingface.co/models/{model}"
    request = urllib.request.Request(
        endpoint,
        data=json.dumps({"inputs": prompt, "options": {"wait_for_model": True}}).encode("utf-8"),
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=180) as response:
            image_bytes = response.read()
        if not image_bytes.startswith(b"\x89PNG") and not image_bytes.startswith(b"\xff\xd8"):
            return False
        output_path.write_bytes(image_bytes)
        return True
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, OSError):
        return False


def _draw_boy(draw: ImageDraw.ImageDraw, center_x: int, ground_y: int, scale: int = 1) -> None:
    head_radius = 42 * scale
    draw.ellipse((center_x - head_radius, ground_y - 250 * scale, center_x + head_radius, ground_y - 166 * scale), fill=(198, 132, 88), outline=(35, 24, 24), width=3 * scale)
    draw.pieslice((center_x - head_radius, ground_y - 260 * scale, center_x + head_radius, ground_y - 166 * scale), 180, 355, fill=(45, 30, 25))
    draw.ellipse((center_x - 18 * scale, ground_y - 220 * scale, center_x - 8 * scale, ground_y - 208 * scale), fill=(20, 20, 25))
    draw.ellipse((center_x + 8 * scale, ground_y - 220 * scale, center_x + 18 * scale, ground_y - 208 * scale), fill=(20, 20, 25))
    draw.arc((center_x - 18 * scale, ground_y - 202 * scale, center_x + 18 * scale, ground_y - 184 * scale), 10, 170, fill=(70, 30, 30), width=3 * scale)
    draw.rounded_rectangle((center_x - 68 * scale, ground_y - 170 * scale, center_x + 68 * scale, ground_y - 20 * scale), radius=28 * scale, fill=(35, 105, 180), outline=(20, 45, 85), width=4 * scale)
    draw.line((center_x - 58 * scale, ground_y - 120 * scale, center_x - 125 * scale, ground_y - 55 * scale), fill=(198, 132, 88), width=18 * scale)
    draw.line((center_x + 58 * scale, ground_y - 120 * scale, center_x + 125 * scale, ground_y - 55 * scale), fill=(198, 132, 88), width=18 * scale)
    draw.line((center_x - 35 * scale, ground_y - 20 * scale, center_x - 48 * scale, ground_y + 70 * scale), fill=(25, 35, 70), width=28 * scale)
    draw.line((center_x + 35 * scale, ground_y - 20 * scale, center_x + 48 * scale, ground_y + 70 * scale), fill=(25, 35, 70), width=28 * scale)
    draw.ellipse((center_x - 70 * scale, ground_y + 55 * scale, center_x - 25 * scale, ground_y + 78 * scale), fill=(30, 25, 30))
    draw.ellipse((center_x + 25 * scale, ground_y + 55 * scale, center_x + 70 * scale, ground_y + 78 * scale), fill=(30, 25, 30))


def _draw_robot(draw: ImageDraw.ImageDraw, center_x: int, ground_y: int, scale: int = 1) -> None:
    draw.rounded_rectangle((center_x - 62 * scale, ground_y - 170 * scale, center_x + 62 * scale, ground_y - 30 * scale), radius=22 * scale, fill=(174, 190, 204), outline=(45, 60, 75), width=5 * scale)
    draw.rounded_rectangle((center_x - 70 * scale, ground_y - 255 * scale, center_x + 70 * scale, ground_y - 155 * scale), radius=30 * scale, fill=(205, 218, 228), outline=(45, 60, 75), width=5 * scale)
    draw.ellipse((center_x - 38 * scale, ground_y - 225 * scale, center_x - 16 * scale, ground_y - 203 * scale), fill=(40, 220, 240), outline=(10, 70, 90), width=3 * scale)
    draw.ellipse((center_x + 16 * scale, ground_y - 225 * scale, center_x + 38 * scale, ground_y - 203 * scale), fill=(40, 220, 240), outline=(10, 70, 90), width=3 * scale)
    draw.line((center_x, ground_y - 255 * scale, center_x, ground_y - 285 * scale), fill=(45, 60, 75), width=5 * scale)
    draw.ellipse((center_x - 10 * scale, ground_y - 300 * scale, center_x + 10 * scale, ground_y - 280 * scale), fill=(255, 190, 70), outline=(120, 70, 20), width=3 * scale)
    draw.line((center_x - 62 * scale, ground_y - 135 * scale, center_x - 110 * scale, ground_y - 55 * scale), fill=(174, 190, 204), width=18 * scale)
    draw.line((center_x + 62 * scale, ground_y - 135 * scale, center_x + 110 * scale, ground_y - 55 * scale), fill=(174, 190, 204), width=18 * scale)
    draw.line((center_x - 32 * scale, ground_y - 30 * scale, center_x - 42 * scale, ground_y + 50 * scale), fill=(174, 190, 204), width=22 * scale)
    draw.line((center_x + 32 * scale, ground_y - 30 * scale, center_x + 42 * scale, ground_y + 50 * scale), fill=(174, 190, 204), width=22 * scale)
    draw.ellipse((center_x - 57 * scale, ground_y + 38 * scale, center_x - 20 * scale, ground_y + 58 * scale), fill=(45, 60, 75))
    draw.ellipse((center_x + 20 * scale, ground_y + 38 * scale, center_x + 57 * scale, ground_y + 58 * scale), fill=(45, 60, 75))


def generate_scene_images(story: dict[str, Any], output_dir: str | Path, use_remote: bool | None = None) -> list[str]:
    target_dir = Path(output_dir)
    target_dir.mkdir(parents=True, exist_ok=True)

    paths: list[str] = []
    remote_enabled = bool(os.getenv("HF_TOKEN")) if use_remote is None else use_remote
    for idx, scene in enumerate(story["scenes"], start=1):
        output_path = target_dir / f"scene_{idx}.png"
        if remote_enabled and _generate_remote_scene_image(_scene_prompt(story, scene), output_path):
            paths.append(str(output_path))
            continue

        seed = hashlib.sha256(f'{story["title"]}:{scene["description"]}'.encode()).digest()
        r, g, b = (seed[0] // 2 + 24, seed[1] // 2 + 24, seed[2] // 2 + 24)
        image = Image.new("RGB", (1280, 720), (r, g, b))
        draw = ImageDraw.Draw(image)
        for band in range(8):
            shade = tuple(min(255, channel + band * 8) for channel in (r, g, b))
            draw.rectangle((0, band * 90, 1280, (band + 1) * 90), fill=shade)
        draw.ellipse((seed[3], 70 + seed[4], seed[3] + 180, 250 + seed[4]), fill=(255, 214, 120))
        for star in range(12):
            x = (seed[(star + 5) % len(seed)] * 5) % 1240
            y = 80 + (seed[(star + 9) % len(seed)] * 2) % 420
            draw.ellipse((x, y, x + 5, y + 5), fill=(240, 248, 255))
        ground_y = 600
        draw.rectangle((0, ground_y, 1280, 720), fill=(35, 70, 54))
        for tree_x in (90, 1120):
            draw.rectangle((tree_x - 14, 430, tree_x + 14, ground_y), fill=(75, 45, 28))
            draw.ellipse((tree_x - 80, 330, tree_x + 80, 500), fill=(38, 112, 73))
            draw.ellipse((tree_x - 45, 285, tree_x + 65, 435), fill=(48, 135, 84))
        draw.rounded_rectangle((470, 450, 810, ground_y + 25), radius=20, fill=(112, 77, 54), outline=(66, 42, 33), width=5)
        _draw_boy(draw, 410, ground_y, 1)
        _draw_robot(draw, 830, ground_y, 1)
        title = f"SCENE {idx}  |  {scene['emotion'].upper()}"
        draw.rounded_rectangle((40, 35, 420, 92), radius=18, fill=(12, 28, 42))
        draw.text((65, 55), title, fill=(255, 255, 255), font=None)
        draw.rounded_rectangle((280, 635, 1000, 695), radius=18, fill=(255, 255, 255))
        draw.text((315, 655), scene["dialogue"], fill=(20, 28, 45), font=None)
        image.save(output_path, format="PNG")
        paths.append(str(output_path))

    return paths


def generate_narration_audio(story: dict[str, Any], output_path: str | Path) -> str | None:
    """Create local narration when pyttsx3 is available; keep the pipeline usable without it."""
    try:
        import pyttsx3
    except ImportError:
        return None

    try:
        target = Path(output_path)
        target.parent.mkdir(parents=True, exist_ok=True)
        text = " ".join(scene["dialogue"] for scene in story["scenes"])
        engine = pyttsx3.init()
        engine.setProperty("rate", 145)
        engine.save_to_file(text, str(target))
        engine.runAndWait()
        return str(target) if target.exists() else None
    except Exception:
        return None


def generate_subtitles_vtt(story: dict[str, Any], output_path: str | Path) -> str:
    target = Path(output_path)
    target.parent.mkdir(parents=True, exist_ok=True)

    lines: list[str] = ["WEBVTT", ""]
    start_time = 0.0
    for scene in story["scenes"]:
        end_time = start_time + float(scene["duration"])
        start_text = _format_vtt_time(start_time)
        end_text = _format_vtt_time(end_time)
        lines.append(f"{start_text} --> {end_text}")
        lines.append(scene["dialogue"])
        lines.append("")
        start_time = end_time

    target.write_text("\n".join(lines), encoding="utf-8")
    return str(target)


def _format_vtt_time(seconds: float) -> str:
    whole = int(seconds)
    milliseconds = int((seconds - whole) * 1000)
    minutes, secs = divmod(whole, 60)
    hours, minutes = divmod(minutes, 60)
    return f"{hours:02d}:{minutes:02d}:{secs:02d}.{milliseconds:03d}"


def write_story_json(story: dict[str, Any], output_path: str | Path) -> str:
    target = Path(output_path)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(story, indent=2), encoding="utf-8")
    return str(target)


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate a structured story JSON from a prompt.")
    parser.add_argument("--prompt", required=True, help="Story prompt")
    parser.add_argument("--output", default="examples/generated_story.json", help="Path to save the JSON output")
    parser.add_argument("--assets-dir", help="Directory for generated scene images, subtitles, and narration")
    args = parser.parse_args()
    story = build_story_from_prompt(args.prompt)
    write_story_json(story, args.output)
    result: dict[str, Any] = {"story": story}
    if args.assets_dir:
        assets_dir = Path(args.assets_dir)
        result["generatedImages"] = generate_scene_images(story, assets_dir)
        result["subtitles"] = generate_subtitles_vtt(story, assets_dir / "subtitles.vtt")
        result["narration"] = generate_narration_audio(story, assets_dir / "narration.wav")
    print(json.dumps(result))


if __name__ == "__main__":
    main()
