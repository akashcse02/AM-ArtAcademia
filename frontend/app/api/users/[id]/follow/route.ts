import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { getSession } from '@/lib/auth';
import Follow from '@/models/Follow';
import User from '@/models/User';
export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Sign in to follow artists.' }, { status: 401 });
  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id) || id === session.id) return NextResponse.json({ error: 'This artist cannot be followed.' }, { status: 400 });
  try {
    await connectDB();
    const target = await User.exists({ _id: id });
    if (!target) return NextResponse.json({ error: 'Artist not found.' }, { status: 404 });
    const existing = await Follow.findOne({ followerId: session.id, followingId: id });
    if (existing) { await existing.deleteOne(); return NextResponse.json({ following: false }); }
    await Follow.create({ followerId: session.id, followingId: id });
    return NextResponse.json({ following: true });
  } catch (error: any) {
    if (error?.code === 11000) return NextResponse.json({ following: true });
    return NextResponse.json({ error: 'Could not update follow.' }, { status: 503 });
  }
}
