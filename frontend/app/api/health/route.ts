import { NextResponse } from 'next/server';

export function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'ai-story-animation-studio',
    storyProvider: process.env.STORY_PROVIDER || 'local',
    videoProvider: process.env.VIDEO_PROVIDER || 'local',
  });
}