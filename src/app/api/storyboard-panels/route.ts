import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/storyboard-panels?sceneId=xxx - List panels by scene
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sceneId = searchParams.get('sceneId');

    if (!sceneId) {
      return NextResponse.json(
        { error: 'sceneId query parameter is required' },
        { status: 400 }
      );
    }

    const panels = await db.storyboardPanel.findMany({
      where: { sceneId },
      orderBy: { order: 'asc' },
    });

    return NextResponse.json(panels);
  } catch (error) {
    console.error('Failed to fetch storyboard panels:', error);
    return NextResponse.json(
      { error: 'Failed to fetch storyboard panels' },
      { status: 500 }
    );
  }
}

// POST /api/storyboard-panels - Create a storyboard panel
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sceneId, description, imageUrl, cameraAngle, notes, order } = body;

    if (!sceneId || typeof sceneId !== 'string') {
      return NextResponse.json(
        { error: 'sceneId is required' },
        { status: 400 }
      );
    }

    // Verify scene exists
    const scene = await db.scene.findUnique({ where: { id: sceneId } });
    if (!scene) {
      return NextResponse.json(
        { error: 'Scene not found' },
        { status: 404 }
      );
    }

    // Get the max order value for this scene's panels
    const maxOrder = await db.storyboardPanel.findFirst({
      where: { sceneId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const panel = await db.storyboardPanel.create({
      data: {
        sceneId,
        description: description || '',
        imageUrl: imageUrl || '',
        cameraAngle: cameraAngle || '',
        notes: notes || '',
        order: order ?? (maxOrder ? maxOrder.order + 1 : 0),
      },
    });

    return NextResponse.json(panel, { status: 201 });
  } catch (error) {
    console.error('Failed to create storyboard panel:', error);
    return NextResponse.json(
      { error: 'Failed to create storyboard panel' },
      { status: 500 }
    );
  }
}
