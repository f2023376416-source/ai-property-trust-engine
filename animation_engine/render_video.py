from __future__ import annotations

import json
from pathlib import Path
from typing import Iterable, List

import imageio.v2 as imageio
import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw


DEFAULT_FPS = 24


def _ensure_dir(path: Path) -> None:
    path.mkdir(parents=True, exist_ok=True)


def _load_image(path: str | Path) -> Image.Image:
    with Image.open(path) as img:
        return img.convert("RGB")


def _make_placeholder_scene(path: Path, theme: str, label: str, accent: tuple[int, int, int]) -> None:
    width, height = 1280, 720
    bg = Image.new("RGB", (width, height), theme)
    draw = ImageDraw.Draw(bg)
    for i in range(0, height, 60):
        alpha = i / height
        overlay = tuple(max(0, min(255, int(channel + (255 - channel) * alpha))) for channel in theme)
        draw.rectangle((0, i, width, i + 30), fill=overlay)
    for idx in range(8):
        x = 120 + idx * 140
        y = 550 - (idx % 4) * 35
        draw.ellipse((x, y, x + 120, y + 120), fill=accent)
    draw.rounded_rectangle((180, 170, 1080, 620), radius=28, fill=(20, 20, 30, 180))
    draw.text((240, 260), label, fill=(255, 255, 255), font=None, anchor=None)
    draw.text((240, 340), "AI Story Animation Studio", fill=(200, 220, 255), font=None)
    bg.save(path)


def _kenburns_frames(image: Image.Image, duration: float = 5.0, fps: int = DEFAULT_FPS) -> List[np.ndarray]:
    total_frames = max(int(duration * fps), 1)
    width, height = image.size
    frames: List[np.ndarray] = []
    for frame_index in range(total_frames):
        t = frame_index / max(1, total_frames - 1)
        scale = 1.0 + (0.20 * t)
        new_w = int(width * scale)
        new_h = int(height * scale)
        resized = image.resize((new_w, new_h), Image.Resampling.LANCZOS)
        offset_x = max(0, (new_w - width) // 2)
        offset_y = max(0, (new_h - height) // 2)
        crop = resized.crop((offset_x, offset_y, offset_x + width, offset_y + height))
        frames.append(np.array(crop))
    return frames


def add_ken_burns_effect(src: str | Path, output: str | Path, duration: float = 5.0, fps: int = DEFAULT_FPS) -> str:
    """Create a slow zoom effect from a static image using Pillow frames and imageio."""
    src_path = Path(src)
    out_path = Path(output)
    _ensure_dir(out_path.parent)

    image = _load_image(src_path)
    frames = _kenburns_frames(image, duration=duration, fps=fps)
    writer = imageio.get_writer(str(out_path), fps=fps, codec="libx264", pixelformat="yuv420p")
    for frame in frames:
        writer.append_data(frame)
    writer.close()
    return str(out_path)


def compose_story_video(image_paths: Iterable[str | Path], output: str | Path, duration_per_image: float = 5.0, fps: int = DEFAULT_FPS) -> str:
    """Compose multiple stills into a single MP4 using Ken Burns motion for each scene."""
    out_path = Path(output)
    _ensure_dir(out_path.parent)
    image_list = list(image_paths)

    writer = imageio.get_writer(str(out_path), fps=fps, codec="libx264", pixelformat="yuv420p")
    for image_path in image_list:
        image = _load_image(image_path)
        for frame in _kenburns_frames(image, duration=duration_per_image, fps=fps):
            writer.append_data(frame)
    writer.close()
    return str(out_path)


def render_story_video(story: dict, image_paths: Iterable[str | Path], output: str | Path, fps: int = DEFAULT_FPS) -> str:
    """Render a planned story using each scene's duration rather than the demo defaults."""
    out_path = Path(output)
    _ensure_dir(out_path.parent)
    images = list(image_paths)
    durations = [float(scene.get("duration", 5)) for scene in story.get("scenes", [])]
    writer = imageio.get_writer(str(out_path), fps=fps, codec="libx264", pixelformat="yuv420p")
    for image_path, duration in zip(images, durations):
        for frame in _kenburns_frames(_load_image(image_path), duration=duration, fps=fps):
            writer.append_data(frame)
    writer.close()
    return str(out_path)


def mux_story_audio(video_path: str | Path, audio_path: str | Path, output: str | Path) -> str:
    """Mux narration into the rendered video using imageio's bundled FFmpeg binary."""
    import subprocess

    output_path = Path(output)
    _ensure_dir(output_path.parent)
    command = [
        imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-i", str(video_path),
        "-stream_loop", "-1", "-i", str(audio_path),
        "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac",
        "-shortest", str(output_path),
    ]
    subprocess.run(command, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    return str(output_path)


def create_demo_scene() -> dict:
    return {
        "title": "The Robot of Lahore",
        "style": "3D animated storybook",
        "duration": 20,
        "characters": [
            {"name": "Ali", "description": "12-year-old boy in a blue hoodie"},
            {"name": "Rafiq", "description": "small magical robot with glowing eyes"},
        ],
        "scenes": [
            {"id": 1, "duration": 5, "description": "Ali discovers a glowing robot in an old library", "camera": "slow_zoom_in", "emotion": "curiosity", "dialogue": "What is this place?"},
            {"id": 2, "duration": 5, "description": "The robot leads Ali through a moonlit market", "camera": "pan_right", "emotion": "wonder", "dialogue": "Follow me, Ali."},
            {"id": 3, "duration": 5, "description": "Ali and the robot share their first magical moment", "camera": "slow_zoom_out", "emotion": "joy", "dialogue": "We can help each other."},
            {"id": 4, "duration": 5, "description": "A bright dawn reveals a hopeful future", "camera": "cross_dissolve", "emotion": "hope", "dialogue": "Our adventure is only beginning."},
        ],
    }


def validate_scene_schema(scene: dict) -> None:
    required = {"title", "style", "duration", "characters", "scenes"}
    missing = required - scene.keys()
    if missing:
        raise ValueError(f"Missing required keys: {sorted(missing)}")
    if not isinstance(scene["scenes"], list) or not scene["scenes"]:
        raise ValueError("Scenes must be a non-empty list.")
    for item in scene["scenes"]:
        if not {"id", "duration", "description", "camera", "emotion", "dialogue"}.issubset(item.keys()):
            raise ValueError(f"Scene item missing required fields: {item}")


def export_scene_json(scene: dict, output_path: str | Path) -> str:
    target = Path(output_path)
    target.parent.mkdir(parents=True, exist_ok=True)
    validate_scene_schema(scene)
    target.write_text(json.dumps(scene, indent=2), encoding="utf-8")
    return str(target)


def generate_demo_story_video(project_root: Path | str | None = None) -> Path:
    root = Path(project_root) if project_root is not None else Path(__file__).resolve().parents[1]
    images_dir = root / "examples" / "generated_images"
    renders_dir = root / "renders"
    _ensure_dir(images_dir)
    _ensure_dir(renders_dir)

    scene_paths: List[Path] = []
    placeholders = [
        ("Scene 1", (35, 82, 139), "Library discovery"),
        ("Scene 2", (19, 45, 69), "Moonlit alley"),
        ("Scene 3", (63, 121, 95), "Magical teamwork"),
        ("Scene 4", (214, 145, 72), "Hopeful dawn"),
    ]
    for index, (label, accent, question) in enumerate(placeholders):
        path = images_dir / f"scene_{index + 1}.png"
        _make_placeholder_scene(path, (25, 30, 40), question, accent)
        scene_paths.append(path)

    output = renders_dir / "demo_story.mp4"
    compose_story_video(scene_paths, output, duration_per_image=5.0, fps=24)
    return output


def main() -> None:
    project_root = Path(__file__).resolve().parents[1]
    example_dir = project_root / "examples"
    output_dir = project_root / "renders"
    _ensure_dir(example_dir)
    _ensure_dir(output_dir)
    scene = create_demo_scene()
    export_scene_json(scene, example_dir / "scene.json")
    video_path = generate_demo_story_video(project_root)
    print(json.dumps({"scene": scene["title"], "duration": scene["duration"], "scenes": len(scene["scenes"]), "video": str(video_path)}, indent=2))


if __name__ == "__main__":
    main()
