import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { getSession } from '@/lib/auth';
import Contest from '@/models/Contest';
import Artwork from '@/models/Artwork';
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Sign in to enter the contest.' }, { status: 401 });
  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ error: 'Contest not found.' }, { status: 404 });
  try {
    const body = await request.json() as { artworkId?: string };
    if (!body.artworkId || !mongoose.Types.ObjectId.isValid(body.artworkId)) return NextResponse.json({ error: 'Choose a valid artwork.' }, { status: 400 });
    await connectDB();
    const contest = await Contest.findOne({ _id: id, status: 'open', startsAt: { $lte: new Date() }, endsAt: { $gt: new Date() } });
    const artwork = await Artwork.findOne({ _id: body.artworkId, authorId: session.id, moderationStatus: 'active' });
    if (!contest || !artwork) return NextResponse.json({ error: 'Contest or your public artwork is not available.' }, { status: 404 });
    if (contest.entries.some((entry: any) => String(entry.artworkId) === String(artwork._id))) return NextResponse.json({ error: 'This artwork is already entered.' }, { status: 409 });
    contest.entries.push({ artworkId: artwork._id, userId: session.id } as never);
    await contest.save();
    return NextResponse.json({ success: true }, { status: 201 });
  } catch { return NextResponse.json({ error: 'Could not enter contest.' }, { status: 503 }); }
}
