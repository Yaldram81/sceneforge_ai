import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/scenes?projectId=xxx - List scenes by project
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    if (!projectId) {
      return NextResponse.json(
        { error: 'projectId query parameter is required' },
        { status: 400 }
      );
    }

    const scenes = await db.scene.findMany({
      where: { projectId },
      orderBy: { order: 'asc' },
      include: { panels: { orderBy: { order: 'asc' } } },
    });

    return NextResponse.json(scenes);
  } catch (error) {
    console.error('Failed to fetch scenes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch scenes' },
      { status: 500 }
    );
  }
}

// POST /api/scenes - Create a scene for a project
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { projectId, title, description, location, timeOfDay, mood, order } =
      body;

    if (!projectId || typeof projectId !== 'string') {
      return NextResponse.json(
        { error: 'projectId is required' },
        { status: 400 }
      );
    }

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return NextResponse.json(
        { error: 'Scene title is required' },
        { status: 400 }
      );
    }

    // Verify project exists
    const project = await db.project.findUnique({ where: { id: projectId } });
    if (!project) {
      return NextResponse.json(
        { error: 'Project not found' },
        { status: 404 }
      );
    }

    // Get the max order value for this project's scenes
    const maxOrder = await db.scene.findFirst({
      where: { projectId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const scene = await db.scene.create({
      data: {
        projectId,
        title: title.trim(),
        description: description || '',
        location: location || '',
        timeOfDay: timeOfDay || '',
        mood: mood || '',
        order: order ?? (maxOrder ? maxOrder.order + 1 : 0),
      },
    });

    return NextResponse.json(scene, { status: 201 });
  } catch (error) {
    console.error('Failed to create scene:', error);
    return NextResponse.json(
      { error: 'Failed to create scene' },
      { status: 500 }
    );
  }
}
