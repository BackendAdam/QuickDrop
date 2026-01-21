import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getOnlineDevices } from '@/lib/storage';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const deviceId = cookieStore.get('quickdrop-device-id')?.value;

    const devices = await getOnlineDevices(deviceId);

    return NextResponse.json(devices);
  } catch (error) {
    console.error('Error getting devices:', error);
    return NextResponse.json(
      { error: 'Failed to get devices' },
      { status: 500 }
    );
  }
}
