import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { clearInbox } from '@/lib/storage';

export async function POST() {
  try {
    const cookieStore = await cookies();
    const deviceId = cookieStore.get('quickdrop-device-id')?.value;

    if (!deviceId) {
      return NextResponse.json(
        { error: 'Device not registered' },
        { status: 401 }
      );
    }

    await clearInbox(deviceId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error clearing inbox:', error);
    return NextResponse.json(
      { error: 'Failed to clear inbox' },
      { status: 500 }
    );
  }
}
