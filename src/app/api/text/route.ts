import { NextRequest, NextResponse } from 'next/server';
import { saveText, getTexts } from '@/lib/storage';

export async function GET() {
  try {
    const texts = await getTexts();
    return NextResponse.json(texts);
  } catch {
    return NextResponse.json(
      { error: 'Failed to fetch texts' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { content } = body;

    if (!content || typeof content !== 'string') {
      return NextResponse.json(
        { error: 'Content is required' },
        { status: 400 }
      );
    }

    if (content.length > 100000) {
      return NextResponse.json(
        { error: 'Text too long. Maximum 100,000 characters.' },
        { status: 400 }
      );
    }

    const entry = await saveText(content);

    return NextResponse.json(entry, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Failed to save text' },
      { status: 500 }
    );
  }
}
