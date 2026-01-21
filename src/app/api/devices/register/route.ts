import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import crypto from 'crypto';
import { registerDevice, updateDeviceName } from '@/lib/storage';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name } = body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { error: 'Device name is required' },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    let deviceId = cookieStore.get('quickdrop-device-id')?.value;

    if (deviceId) {
      // Update existing device name
      await updateDeviceName(deviceId, name.trim());
    } else {
      // Create new device
      deviceId = crypto.randomUUID();
      await registerDevice(deviceId, name.trim());
    }

    const response = NextResponse.json({
      id: deviceId,
      name: name.trim(),
    });

    // Set cookie for 1 year
    response.cookies.set('quickdrop-device-id', deviceId, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 365,
      path: '/',
    });

    // Also store the device name in a separate cookie for client access
    response.cookies.set('quickdrop-device-name', name.trim(), {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 365,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Error registering device:', error);
    return NextResponse.json(
      { error: 'Failed to register device' },
      { status: 500 }
    );
  }
}
