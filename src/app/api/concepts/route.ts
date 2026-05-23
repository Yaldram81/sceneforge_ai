import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/concepts?projectId=xxx - List concept art by project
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

    const concepts = await db.conceptArt.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(concepts);
  } catch (error) {
    console.error('Failed to fetch concept art:', error);
    return NextResponse.json(
      { error: 'Failed to fetch concept art' },
      { status: 500 }
    );
  }
}

// POST /api/concepts - Create concept art entry
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { projectId, title, description, imageUrl, category, prompt } = body;

    if (!projectId || typeof projectId !== 'string') {
      return NextResponse.json(
        { error: 'projectId is required' },
        { status: 400 }
      );
    }

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return NextResponse.json(
        { error: 'Title is required' },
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

    const concept = await db.conceptArt.create({
      data: {
        projectId,
        title: title.trim(),
        description: description || '',
        imageUrl: imageUrl || '',
        category: category || 'concept',
        prompt: prompt || '',
      },
    });

    return NextResponse.json(concept, { status: 201 });
  } catch (error) {
    console.error('Failed to create concept art:', error);
    return NextResponse.json(
      { error: 'Failed to create concept art' },
      { status: 500 }
    );
  }
}
