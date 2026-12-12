import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSession } from '@/lib/auth';
import Artwork from '@/models/Artwork';
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  try {
    await connectDB();
    const records = await Artwork.find({ authorId: session.id, moderationStatus: 'active' }).select('title imageUrl imageData tags shareSlug createdAt').sort({ createdAt: -1 }).limit(100).lean() as any[];
    return NextResponse.json({ items: records.map((item) => ({ id: String(item._id), title: item.title, imageUrl: item.imageUrl || '', imageData: item.imageData || '', tags: item.tags || [], shareSlug: item.shareSlug, createdAt: item.createdAt })) });
  } catch { return NextResponse.json({ error: 'Your published artworks are unavailable.' }, { status: 503 }); }
}
