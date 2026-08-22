import { NextRequest, NextResponse } from 'next/server';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

function getPythonExecutable(projectRoot: string) {
  const candidates = [
    path.join(projectRoot, '.venv', 'Scripts', 'python.exe'),
    path.join(path.resolve(projectRoot, '..'), '.venv', 'Scripts', 'python.exe'),
    'python',
  ];
  return candidates.find((candidate) => candidate === 'python' || fs.existsSync(candidate)) ?? 'python';
}

function runPython(pythonExecutable: string, projectRoot: string, args: string[]) {
  return new Promise<{ stdout: string; stderr: string; code: number | null }>((resolve, reject) => {
    const child = spawn(pythonExecutable, args, { cwd: projectRoot, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => { stdout += chunk.toString(); });
    child.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
    child.on('error', reject);
    child.on('close', (code) => resolve({ stdout, stderr, code }));
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    if (!prompt) return NextResponse.json({ error: 'Prompt cannot be empty.' }, { status: 400 });
    if (prompt.length > 2000) return NextResponse.json({ error: 'Prompt must be 2,000 characters or fewer.' }, { status: 413 });

    const projectRoot = path.resolve(process.cwd(), '..');
    const publicDir = path.join(projectRoot, 'frontend', 'public');
    const outputDir = path.join(publicDir, 'story-assets', `story-${Date.now()}`);
    const storyPath = path.join(outputDir, 'story.json');
    const result = await runPython(getPythonExecutable(projectRoot), projectRoot, [
      path.join(projectRoot, 'animation_engine', 'story_pipeline.py'),
      '--prompt', prompt,
      '--output', storyPath,
      '--assets-dir', outputDir,
    ]);

    if (result.code !== 0) throw new Error(result.stderr || 'Asset generation failed.');
    const payload = JSON.parse(result.stdout.trim().split('\n').pop() || '{}');
    const toPublicUrl = (filePath: string | null) => filePath ? `/${path.relative(publicDir, filePath).replace(/\\/g, '/')}` : null;

    return NextResponse.json({
      story: payload.story,
      generatedImages: (payload.generatedImages ?? []).map(toPublicUrl),
      subtitles: toPublicUrl(payload.subtitles),
      narration: toPublicUrl(payload.narration),
    });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Asset generation failed.' }, { status: 500 });
  }
}