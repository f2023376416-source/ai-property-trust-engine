import { NextRequest, NextResponse } from 'next/server';
import { existsSync } from 'fs';
import { promises as fs } from 'fs';
import { spawn } from 'child_process';
import path from 'path';

function pythonExecutable(projectRoot: string) {
  const candidates = [
    path.join(projectRoot, '.venv', 'Scripts', 'python.exe'),
    path.join(path.resolve(projectRoot, '..'), '.venv', 'Scripts', 'python.exe'),
    'python',
  ];
  return candidates.find((candidate) => candidate === 'python' || existsSync(candidate)) ?? 'python';
}

function storyNarration(story: { scenes: { dialogue?: string }[] }) {
  return story.scenes.map((scene) => scene.dialogue).filter(Boolean).join(' ');
}

async function renderWithHeyGen(story: { scenes: { dialogue?: string }[] }) {
  const apiKey = process.env.HEYGEN_API_KEY?.trim();
  const avatarId = process.env.HEYGEN_AVATAR_ID?.trim();
  const voiceId = process.env.HEYGEN_VOICE_ID?.trim();
  if (!apiKey || !avatarId || !voiceId) {
    throw new Error('HeyGen requires HEYGEN_API_KEY, HEYGEN_AVATAR_ID, and HEYGEN_VOICE_ID in frontend/.env.local.');
  }

  const createResponse = await fetch('https://api.heygen.com/v2/video/generate', {
    method: 'POST',
    headers: { 'X-Api-Key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      video_inputs: [{
        character: { type: 'avatar', avatar_id: avatarId, avatar_style: 'normal' },
        voice: { type: 'text', input_text: storyNarration(story), voice_id: voiceId },
        background: { type: 'color', value: '#101827' },
      }],
      dimension: { width: 1280, height: 720 },
    }),
  });
  const created = await createResponse.json();
  if (!createResponse.ok || !created?.data?.video_id) {
    throw new Error(created?.error?.message || created?.message || 'HeyGen video creation failed.');
  }

  const videoId = created.data.video_id as string;
  const deadline = Date.now() + 10 * 60 * 1000;
  while (Date.now() < deadline) {
    const statusResponse = await fetch(`https://api.heygen.com/v1/video_status.get?video_id=${encodeURIComponent(videoId)}`, { headers: { 'X-Api-Key': apiKey } });
    const status = await statusResponse.json();
    const state = status?.data?.status;
    if (state === 'completed' && status?.data?.video_url) {
      const videoResponse = await fetch(status.data.video_url);
      if (!videoResponse.ok) throw new Error('HeyGen returned an unavailable video URL.');
      return Buffer.from(await videoResponse.arrayBuffer());
    }
    if (state === 'failed') throw new Error(status?.data?.error || 'HeyGen video generation failed.');
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  throw new Error('HeyGen video generation timed out.');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const story = body?.story;
    if (!story || !Array.isArray(story.scenes) || story.scenes.length === 0) {
      return NextResponse.json({ error: 'A valid story object is required.' }, { status: 400 });
    }
    if (story.scenes.length > 12) {
      return NextResponse.json({ error: 'A story can contain at most 12 scenes.' }, { status: 413 });
    }

    if (process.env.VIDEO_PROVIDER === 'heygen') {
      const video = await renderWithHeyGen(story);
      return new NextResponse(video, { headers: { 'Content-Type': 'video/mp4', 'Content-Disposition': 'inline; filename="heygen-story.mp4"' } });
    }

    const projectRoot = path.resolve(process.cwd(), '..');
    const outputDir = path.join(projectRoot, 'frontend', 'public', 'story-renders');
    const outputPath = path.join(outputDir, `story-${Date.now()}.mp4`);
    const rawOutputPath = path.join(outputDir, `raw-${Date.now()}.mp4`);
    const assetDir = path.join(outputDir, `assets-${Date.now()}`);
    const script = `
import json
import sys
from pathlib import Path
sys.path.insert(0, r"${projectRoot.replace(/\\/g, '\\\\')}")
from animation_engine.story_pipeline import generate_narration_audio, generate_scene_images
from animation_engine.render_video import mux_story_audio, render_story_video
story = json.loads(sys.argv[1])
assets = Path(sys.argv[2])
assets.mkdir(parents=True, exist_ok=True)
images = generate_scene_images(story, assets)
raw_video = Path(sys.argv[3])
final_video = Path(sys.argv[4])
render_story_video(story, images, raw_video)
narration_path = generate_narration_audio(story, assets / 'narration.wav')
if narration_path:
    mux_story_audio(raw_video, narration_path, final_video)
else:
    final_video.write_bytes(raw_video.read_bytes())
print(final_video)
`;

    const result = await new Promise<{ stderr: string; code: number | null }>((resolve, reject) => {
      const child = spawn(pythonExecutable(projectRoot), ['-c', script, JSON.stringify(story), assetDir, rawOutputPath, outputPath], {
        cwd: projectRoot,
        stdio: ['ignore', 'ignore', 'pipe'],
      });
      let stderr = '';
      child.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
      child.on('error', reject);
      child.on('close', (code) => resolve({ stderr, code }));
    });

    if (result.code !== 0) throw new Error(result.stderr || 'Python render failed.');
    const video = await fs.readFile(outputPath);
    return new NextResponse(video, { headers: { 'Content-Type': 'video/mp4', 'Content-Disposition': 'inline; filename="story.mp4"' } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to render MP4.' }, { status: 500 });
  }
}