import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const concept = await db.conceptArt.findUnique({ where: { id } });
    if (!concept) {
      return NextResponse.json({ error: 'Concept art not found' }, { status: 404 });
    }
    return NextResponse.json(concept);
  } catch (error) {
    console.error('Failed to fetch concept art:', error);
    return NextResponse.json({ error: 'Failed to fetch concept art' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const concept = await db.conceptArt.update({
      where: { id },
      data: body,
    });
    return NextResponse.json(concept);
  } catch (error) {
    console.error('Failed to update concept art:', error);
    return NextResponse.json({ error: 'Failed to update concept art' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.conceptArt.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete concept art:', error);
    return NextResponse.json({ error: 'Failed to delete concept art' }, { status: 500 });
  }
}
