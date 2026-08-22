import { NextRequest, NextResponse } from 'next/server';
import { existsSync } from 'fs';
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    if (!prompt) return NextResponse.json({ error: 'Prompt cannot be empty.' }, { status: 400 });
    if (prompt.length > 2000) return NextResponse.json({ error: 'Prompt must be 2,000 characters or fewer.' }, { status: 413 });

    if (process.env.STORY_PROVIDER === 'remote') {
      const spaceUrl = process.env.HF_SPACE_URL?.trim().replace(/\/$/, '');
      if (!spaceUrl) return NextResponse.json({ error: 'HF_SPACE_URL is required for remote story generation.' }, { status: 503 });
      const remoteResponse = await fetch(`${spaceUrl}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const remotePayload = await remoteResponse.json();
      if (!remoteResponse.ok || !remotePayload?.story) {
        throw new Error(remotePayload?.detail || remotePayload?.error || 'Remote story generation failed.');
      }
      return NextResponse.json({ story: remotePayload.story, provider: 'remote' });
    }

    const projectRoot = path.resolve(process.cwd(), '..');
    const scriptPath = path.join(projectRoot, 'animation_engine', 'story_pipeline.py');
    const result = await new Promise<{ stdout: string; stderr: string; code: number | null }>((resolve, reject) => {
      const child = spawn(pythonExecutable(projectRoot), [scriptPath, '--prompt', prompt], {
        cwd: projectRoot,
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      let stdout = '';
      let stderr = '';
      child.stdout.on('data', (chunk) => { stdout += chunk.toString(); });
      child.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
      child.on('error', reject);
      child.on('close', (code) => resolve({ stdout, stderr, code }));
    });

    if (result.code !== 0) throw new Error(result.stderr || 'Story generation failed.');
    const payload = JSON.parse(result.stdout.trim().split('\n').pop() || '{}');
    return NextResponse.json({ story: payload.story });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Story generation failed.' }, { status: 500 });
  }
}