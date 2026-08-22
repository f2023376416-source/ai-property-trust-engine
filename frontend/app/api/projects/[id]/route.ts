import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

function projectPath(id: string) {
  return path.join(process.cwd(), '..', 'data', 'projects', `${id}.json`);
}

export async function GET(_request: NextRequest, context: { params: { id: string } }) {
  try {
    const project = JSON.parse(await fs.readFile(projectPath(context.params.id), 'utf8'));
    return NextResponse.json({ project });
  } catch {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  }
}

export async function PUT(request: NextRequest, context: { params: { id: string } }) {
  try {
    const target = projectPath(context.params.id);
    const existing = JSON.parse(await fs.readFile(target, 'utf8'));
    const body = await request.json();
    const story = body?.story;
    if (!story || typeof story.title !== 'string' || !Array.isArray(story.scenes)) {
      return NextResponse.json({ error: 'A valid story is required.' }, { status: 400 });
    }

    const project = { ...existing, title: story.title, story, assets: body.assets ?? existing.assets, updatedAt: new Date().toISOString() };
    await fs.writeFile(target, JSON.stringify(project, null, 2), 'utf8');
    return NextResponse.json({ project });
  } catch {
    return NextResponse.json({ error: 'Unable to update project.' }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: { params: { id: string } }) {
  try {
    await fs.unlink(projectPath(context.params.id));
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  }
}