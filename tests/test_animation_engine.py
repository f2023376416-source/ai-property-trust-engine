import json
from pathlib import Path

from animation_engine.render_video import create_demo_scene, export_scene_json, validate_scene_schema


def test_scene_schema_is_valid() -> None:
    scene = create_demo_scene()
    validate_scene_schema(scene)
    assert scene["title"] == "The Robot of Lahore"
    assert len(scene["scenes"]) >= 4


def test_scene_export_writes_json(tmp_path: Path) -> None:
    scene = create_demo_scene()
    output = tmp_path / "exported_scene.json"
    result = export_scene_json(scene, output)
    assert result == str(output)
    loaded = json.loads(output.read_text(encoding="utf-8"))
    assert loaded["title"] == scene["title"]
