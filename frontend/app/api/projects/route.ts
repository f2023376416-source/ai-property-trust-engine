import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

type Project = {
  id: string;
  title: string;
  prompt: string;
  story: unknown;
  assets?: unknown;
  createdAt: string;
};

function projectDirectory() {
  return path.join(process.cwd(), '..', 'data', 'projects');
}

export async function GET() {
  try {
    const directory = projectDirectory();
    await fs.mkdir(directory, { recursive: true });
    const names = (await fs.readdir(directory)).filter((name) => name.endsWith('.json'));
    const projects = await Promise.all(names.map(async (name) => JSON.parse(await fs.readFile(path.join(directory, name), 'utf8')) as Project));
    projects.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
    return NextResponse.json({ projects });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to load projects.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const story = body?.story;
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    if (!story || typeof story.title !== 'string') {
      return NextResponse.json({ error: 'A valid story is required.' }, { status: 400 });
    }

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const project: Project = { id, title: story.title, prompt, story, assets: body.assets, createdAt: new Date().toISOString() };
    const directory = projectDirectory();
    await fs.mkdir(directory, { recursive: true });
    await fs.writeFile(path.join(directory, `${id}.json`), JSON.stringify(project, null, 2), 'utf8');
    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to save project.' }, { status: 500 });
  }
}
