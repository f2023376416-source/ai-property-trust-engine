from pathlib import Path

import animation_engine.story_pipeline as story_pipeline
from animation_engine.story_pipeline import (
    build_story_from_prompt,
    generate_scene_images,
    generate_subtitles_vtt,
)


def test_build_story_from_prompt_returns_scene_plan() -> None:
    story = build_story_from_prompt("A boy discovers a magical robot in Lahore")
    assert story["title"]
    assert len(story["scenes"]) >= 3
    assert story["scenes"][0]["dialogue"]


def test_story_fallback_is_used_without_hugging_face_token(monkeypatch) -> None:
    monkeypatch.delenv("HF_TOKEN", raising=False)
    story = build_story_from_prompt("A girl explores a floating library")
    assert story["characters"]
    assert len(story["scenes"]) == 4
    assert story["duration"] == 20


def test_generate_scene_images_creates_png_files(tmp_path: Path) -> None:
    story = build_story_from_prompt("A boy discovers a magical robot in Lahore")
    paths = generate_scene_images(story, tmp_path)
    assert len(paths) == len(story["scenes"])
    assert all(Path(path).exists() for path in paths)
    assert all(Path(path).suffix.lower() == ".png" for path in paths)


def test_generate_scene_images_can_use_remote_provider_without_network(tmp_path: Path, monkeypatch) -> None:
    story = build_story_from_prompt("A boy discovers a magical robot in Lahore")

    def fake_remote(prompt: str, output_path: Path) -> bool:
        output_path.write_bytes(b"\x89PNG\r\n\x1a\n")
        return True

    monkeypatch.setattr(story_pipeline, "_generate_remote_scene_image", fake_remote)
    paths = generate_scene_images(story, tmp_path, use_remote=True)

    assert len(paths) == len(story["scenes"])
    assert all(Path(path).read_bytes().startswith(b"\x89PNG") for path in paths)


def test_generate_subtitles_vtt_creates_valid_file(tmp_path: Path) -> None:
    story = build_story_from_prompt("A boy discovers a magical robot in Lahore")
    output = tmp_path / "subtitles.vtt"
    path = generate_subtitles_vtt(story, output)
    content = output.read_text(encoding="utf-8")
    assert path == str(output)
    assert "WEBVTT" in content
    assert "00:00:00.000" in content
