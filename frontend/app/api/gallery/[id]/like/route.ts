import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { getSession } from '@/lib/auth';
import Artwork from '@/models/Artwork';
export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Sign in to like artwork.' }, { status: 401 });
  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ error: 'Artwork not found.' }, { status: 404 });
  try {
    await connectDB();
    const artwork = await Artwork.findOne({ _id: id, moderationStatus: 'active' }).select('likes');
    if (!artwork) return NextResponse.json({ error: 'Artwork not found.' }, { status: 404 });
    const liked = artwork.likes.some((userId: unknown) => String(userId) === session.id);
    if (liked) artwork.likes = artwork.likes.filter((userId: unknown) => String(userId) !== session.id);
    else artwork.likes.push(new mongoose.Types.ObjectId(session.id));
    await artwork.save();
    return NextResponse.json({ liked: !liked, likesCount: artwork.likes.length });
  } catch { return NextResponse.json({ error: 'Could not update like.' }, { status: 503 }); }
}
