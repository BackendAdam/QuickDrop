import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getDevice, saveInboxFile } from '@/lib/storage';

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

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Check file size (100MB limit)
    if (file.size > 100 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 100MB.' },
        { status: 400 }
      );
    }

    const inboxItem = await saveInboxFile(
      targetDeviceId,
      file,
      senderDeviceId,
      senderDeviceName
    );

    return NextResponse.json(inboxItem);
  } catch (error) {
    console.error('Error sending file:', error);
    return NextResponse.json(
      { error: 'Failed to send file' },
      { status: 500 }
    );
  }
}
