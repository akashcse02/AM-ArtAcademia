import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { getAdminSession } from '@/lib/admin';
import Contest from '@/models/Contest';
import Artwork from '@/models/Artwork';
import mongoose from 'mongoose';

export async function GET() {
  try {
    await connectDB();
    const session = await getSession();
    const now = new Date();
    await Contest.updateMany({ status: 'scheduled', startsAt: { $lte: now }, endsAt: { $gt: now } }, { $set: { status: 'open' } });
    await Contest.updateMany({ status: { $in: ['scheduled', 'open'] }, endsAt: { $lte: now } }, { $set: { status: 'closed' } });
    const contests = await Contest.find({ status: { $in: ['open', 'scheduled'] } }).sort({ startsAt: 1 }).limit(8).lean() as any[];
    const artworkIds = contests.flatMap((contest) => contest.entries.map((entry: any) => entry.artworkId));
    const artworks = artworkIds.length ? await Artwork.find({ _id: { $in: artworkIds }, moderationStatus: 'active' }).select('title authorName imageUrl imageData shareSlug').lean() as any[] : [];
    const artworkMap = new Map(artworks.map((artwork) => [String(artwork._id), artwork]));
    return NextResponse.json({ contests: contests.map((contest) => ({
      id: String(contest._id), title: contest.title, theme: contest.theme, startsAt: contest.startsAt, endsAt: contest.endsAt, status: contest.status, hasVoted: Boolean(session && contest.votes.some((vote: any) => String(vote.userId) === session.id)),
      entries: contest.entries.map((entry: any) => { const artwork = artworkMap.get(String(entry.artworkId)); return artwork ? { id: String(artwork._id), title: artwork.title, authorName: artwork.authorName, imageUrl: artwork.imageUrl, imageData: artwork.imageData, shareSlug: artwork.shareSlug, votes: contest.votes.filter((vote: any) => String(vote.artworkId) === String(entry.artworkId)).length, votedByMe: Boolean(session && contest.votes.some((vote: any) => String(vote.userId) === session.id && String(vote.artworkId) === String(entry.artworkId))) } : null; }).filter(Boolean),
    })) });
  } catch { return NextResponse.json({ error: 'Contests are unavailable.' }, { status: 503 }); }
}

export async function POST(request: NextRequest) {
  const auth = await getAdminSession();
  if (!auth.session) return NextResponse.json({ error: auth.error === 'unauthorized' ? 'Sign in required.' : 'Admin access required.' }, { status: auth.error === 'unauthorized' ? 401 : 403 });
  try {
    const body = await request.json() as { title?: string; theme?: string; startsAt?: string; endsAt?: string };
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const theme = typeof body.theme === 'string' ? body.theme.trim() : '';
    const startsAt = new Date(body.startsAt || ''); const endsAt = new Date(body.endsAt || '');
    if (title.length < 3 || title.length > 100 || theme.length < 3 || theme.length > 240 || Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime()) || endsAt <= startsAt) return NextResponse.json({ error: 'Enter a valid title, theme and date range.' }, { status: 400 });
    const status = startsAt <= new Date() && endsAt > new Date() ? 'open' : startsAt > new Date() ? 'scheduled' : 'closed';
    const contest = await Contest.create({ title, theme, startsAt, endsAt, status, createdBy: new mongoose.Types.ObjectId(auth.session.id) });
    return NextResponse.json({ contest: { id: String(contest._id), title: contest.title, status: contest.status } }, { status: 201 });
  } catch { return NextResponse.json({ error: 'Could not create contest.' }, { status: 503 }); }
}
