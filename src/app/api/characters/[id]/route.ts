import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// PATCH /api/characters/[id] - Update a character
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await db.character.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: 'Character not found' },
        { status: 404 }
      );
    }

    const updated = await db.character.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name.trim() }),
        ...(body.role !== undefined && { role: body.role }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.backstory !== undefined && { backstory: body.backstory }),
        ...(body.personality !== undefined && { personality: body.personality }),
        ...(body.appearance !== undefined && { appearance: body.appearance }),
        ...(body.portraitB64 !== undefined && { portraitB64: body.portraitB64 }),
        ...(body.order !== undefined && { order: body.order }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Failed to update character:', error);
    return NextResponse.json(
      { error: 'Failed to update character' },
      { status: 500 }
    );
  }
}

// DELETE /api/characters/[id] - Delete a character
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await db.character.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: 'Character not found' },
        { status: 404 }
      );
    }

    await db.character.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete character:', error);
    return NextResponse.json(
      { error: 'Failed to delete character' },
      { status: 500 }
    );
  }
}
