import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getDevice, addToInbox } from '@/lib/storage';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ deviceId: string }> }
) {
  try {
    const cookieStore = await cookies();
    const senderDeviceId = cookieStore.get('quickdrop-device-id')?.value;
    const senderDeviceName = cookieStore.get('quickdrop-device-name')?.value || 'Unknown Device';

    if (!senderDeviceId) {
      return NextResponse.json(
        { error: 'Device not registered' },
        { status: 401 }
      );
    }

    const { deviceId: targetDeviceId } = await params;

    // Verify target device exists
    const targetDevice = await getDevice(targetDeviceId);
    if (!targetDevice) {
      return NextResponse.json(
        { error: 'Target device not found' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { content } = body;

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return NextResponse.json(
        { error: 'Text content is required' },
        { status: 400 }
      );
    }

    const inboxItem = await addToInbox(targetDeviceId, {
      type: 'text',
      fromDeviceId: senderDeviceId,
      fromDeviceName: senderDeviceName,
      createdAt: new Date().toISOString(),
      content: content.trim(),
    });

    return NextResponse.json(inboxItem);
  } catch (error) {
    console.error('Error sending text:', error);
    return NextResponse.json(
      { error: 'Failed to send text' },
      { status: 500 }
    );
  }
}
