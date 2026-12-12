import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import ContentOverride from '@/models/ContentOverride';
export async function GET() {
  try {
    await connectDB();
    const overrides = await ContentOverride.find({ enabled: false }).select('contentType contentId').lean() as any[];
    return NextResponse.json({ hiddenTemplates: overrides.filter((item) => item.contentType === 'template').map((item) => item.contentId), hiddenLessons: overrides.filter((item) => item.contentType === 'lesson').map((item) => item.contentId) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch { return NextResponse.json({ hiddenTemplates: [], hiddenLessons: [] }); }
}
