import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSession } from '@/lib/auth';
import Artwork from '@/models/Artwork';

function escapeRegex(value: string) { return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const session = await getSession();
    const search = (request.nextUrl.searchParams.get('q') || '').trim().slice(0, 80);
    const tag = (request.nextUrl.searchParams.get('tag') || '').trim().toLowerCase().slice(0, 32);
    const sort = request.nextUrl.searchParams.get('sort') === 'popular' ? 'popular' : 'recent';
    const filter: Record<string, unknown> = { moderationStatus: 'active' };
    if (search) filter.$or = [
      { title: { $regex: escapeRegex(search), $options: 'i' } },
      { description: { $regex: escapeRegex(search), $options: 'i' } },
      { tags: { $regex: escapeRegex(search), $options: 'i' } },
      { authorName: { $regex: escapeRegex(search), $options: 'i' } },
    ];
    if (tag) filter.tags = tag;
    const records = sort === 'popular'
      ? await Artwork.aggregate([{ $match: filter }, { $addFields: { likesCount: { $size: { $ifNull: ['$likes', []] } } } }, { $sort: { likesCount: -1, createdAt: -1 } }, { $limit: 48 }])
      : await Artwork.find(filter).select('authorId authorName title description imageUrl imageData tags likes comments shareSlug createdAt updatedAt').sort({ createdAt: -1 }).limit(48).lean();
    const items = records.map((item: any) => ({
      id: String(item._id), authorId: String(item.authorId), authorName: item.authorName,
      title: item.title, description: item.description, imageUrl: item.imageUrl || '', imageData: item.imageData || '',
      tags: item.tags || [], likesCount: item.likesCount ?? item.likes?.length ?? 0, commentsCount: item.comments?.length || 0,
      likedByMe: Boolean(session && item.likes?.some((id: unknown) => String(id) === session.id)),
      shareSlug: item.shareSlug, createdAt: item.createdAt,
    }));
    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ error: 'Gallery is temporarily unavailable.' }, { status: 503 });
  }
}
