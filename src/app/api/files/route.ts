import { NextResponse } from 'next/server';
import { getFiles } from '@/lib/storage';

export async function GET() {
  try {
    const files = await getFiles();
    return NextResponse.json(files);
  } catch {
    return NextResponse.json(
      { error: 'Failed to fetch files' },
      { status: 500 }
    );
  }
}
