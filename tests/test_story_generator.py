from animation_engine.story_generator import generate_story_from_prompt


def test_story_generator_creates_valid_scene_json() -> None:
    story = generate_story_from_prompt("A boy discovers a magical robot in Lahore")
    assert story["title"]
    assert len(story["characters"]) >= 2
    assert len(story["scenes"]) >= 3
    assert all("dialogue" in scene for scene in story["scenes"])
    assert all("camera" in scene for scene in story["scenes"])
