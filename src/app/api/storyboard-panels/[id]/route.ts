import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/storyboard-panels/[id] - Get a single storyboard panel
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const panel = await db.storyboardPanel.findUnique({ where: { id } });

    if (!panel) {
      return NextResponse.json(
        { error: 'Storyboard panel not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(panel);
  } catch (error) {
    console.error('Failed to fetch storyboard panel:', error);
    return NextResponse.json(
      { error: 'Failed to fetch storyboard panel' },
      { status: 500 }
    );
  }
}

// PATCH /api/storyboard-panels/[id] - Update a storyboard panel
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await db.storyboardPanel.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: 'Storyboard panel not found' },
        { status: 404 }
      );
    }

    const updated = await db.storyboardPanel.update({
      where: { id },
      data: {
        ...(body.description !== undefined && { description: body.description }),
        ...(body.imageUrl !== undefined && { imageUrl: body.imageUrl }),
        ...(body.cameraAngle !== undefined && { cameraAngle: body.cameraAngle }),
        ...(body.notes !== undefined && { notes: body.notes }),
        ...(body.order !== undefined && { order: body.order }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Failed to update storyboard panel:', error);
    return NextResponse.json(
      { error: 'Failed to update storyboard panel' },
      { status: 500 }
    );
  }
}

// DELETE /api/storyboard-panels/[id] - Delete a storyboard panel
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await db.storyboardPanel.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: 'Storyboard panel not found' },
        { status: 404 }
      );
    }

    await db.storyboardPanel.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete storyboard panel:', error);
    return NextResponse.json(
      { error: 'Failed to delete storyboard panel' },
      { status: 500 }
    );
  }
}
