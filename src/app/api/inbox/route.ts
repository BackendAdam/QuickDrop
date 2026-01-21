import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getInbox } from '@/lib/storage';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const deviceId = cookieStore.get('quickdrop-device-id')?.value;

    if (!deviceId) {
      return NextResponse.json(
        { error: 'Device not registered' },
        { status: 401 }
      );
    }

    const inbox = await getInbox(deviceId);

    return NextResponse.json(inbox);
  } catch (error) {
    console.error('Error getting inbox:', error);
    return NextResponse.json(
      { error: 'Failed to get inbox' },
      { status: 500 }
    );
  }
}
