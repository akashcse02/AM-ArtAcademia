import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { getSession } from '@/lib/auth';
import Contest from '@/models/Contest';
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Sign in to vote.' }, { status: 401 });
  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ error: 'Contest not found.' }, { status: 404 });
  try {
    const body = await request.json() as { artworkId?: string };
    if (!body.artworkId || !mongoose.Types.ObjectId.isValid(body.artworkId)) return NextResponse.json({ error: 'Choose an artwork.' }, { status: 400 });
    await connectDB();
    const contest = await Contest.findOne({ _id: id, status: 'open', endsAt: { $gt: new Date() } });
    if (!contest || !contest.entries.some((entry: any) => String(entry.artworkId) === body.artworkId)) return NextResponse.json({ error: 'This entry is not available for voting.' }, { status: 404 });
    const priorVote = contest.votes.find((vote: any) => String(vote.userId) === session.id);
    if (priorVote) return NextResponse.json({ error: 'You have already voted in this contest.' }, { status: 409 });
    contest.votes.push({ userId: session.id, artworkId: body.artworkId } as never);
    await contest.save();
    return NextResponse.json({ success: true }, { status: 201 });
  } catch { return NextResponse.json({ error: 'Could not record vote.' }, { status: 503 }); }
}
