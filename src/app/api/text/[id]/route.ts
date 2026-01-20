import { NextRequest, NextResponse } from 'next/server';
import { deleteText } from '@/lib/storage';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const success = await deleteText(id);

    if (!success) {
      return NextResponse.json(
        { error: 'Text not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: 'Failed to delete text' },
      { status: 500 }
    );
  }
}
