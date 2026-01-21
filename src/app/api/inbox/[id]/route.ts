import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { deleteInboxItem, getInboxFile } from '@/lib/storage';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const deviceId = cookieStore.get('quickdrop-device-id')?.value;

    if (!deviceId) {
      return NextResponse.json(
        { error: 'Device not registered' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const deleted = await deleteInboxItem(deviceId, id);

    if (!deleted) {
      return NextResponse.json(
        { error: 'Item not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting inbox item:', error);
    return NextResponse.json(
      { error: 'Failed to delete inbox item' },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const deviceId = cookieStore.get('quickdrop-device-id')?.value;

    if (!deviceId) {
      return NextResponse.json(
        { error: 'Device not registered' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const result = await getInboxFile(deviceId, id);

    if (!result) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }

    const { buffer, item } = result;

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${item.originalName}"`,
        'Content-Length': buffer.length.toString(),
      },
    });
  } catch (error) {
    console.error('Error downloading inbox file:', error);
    return NextResponse.json(
      { error: 'Failed to download file' },
      { status: 500 }
    );
  }
}
