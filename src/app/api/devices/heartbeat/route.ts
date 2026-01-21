import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { updateDeviceHeartbeat, getDevice } from '@/lib/storage';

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

    const device = await getDevice(deviceId);
    if (!device) {
      return NextResponse.json(
        { error: 'Device not found' },
        { status: 404 }
      );
    }

    await updateDeviceHeartbeat(deviceId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating heartbeat:', error);
    return NextResponse.json(
      { error: 'Failed to update heartbeat' },
      { status: 500 }
    );
  }
}
