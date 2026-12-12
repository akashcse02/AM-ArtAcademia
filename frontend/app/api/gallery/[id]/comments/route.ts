import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { getSession } from '@/lib/auth';
import Artwork from '@/models/Artwork';
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Sign in to comment.' }, { status: 401 });
  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ error: 'Artwork not found.' }, { status: 404 });
  try {
    const body = await request.json() as { body?: string };
    const comment = typeof body.body === 'string' ? body.body.trim() : '';
    if (comment.length < 2 || comment.length > 700) return NextResponse.json({ error: 'Comment must be between 2 and 700 characters.' }, { status: 400 });
    await connectDB();
    const artwork = await Artwork.findOne({ _id: id, moderationStatus: 'active' });
    if (!artwork) return NextResponse.json({ error: 'Artwork not found.' }, { status: 404 });
    artwork.comments.push({ userId: new mongoose.Types.ObjectId(session.id), userName: session.name || 'Artist', body: comment } as never);
    await artwork.save();
    const saved = artwork.comments[artwork.comments.length - 1] as any;
    return NextResponse.json({ comment: { id: String(saved._id), userName: saved.userName, body: saved.body, createdAt: saved.createdAt } }, { status: 201 });
  } catch { return NextResponse.json({ error: 'Could not post comment.' }, { status: 503 }); }
}
