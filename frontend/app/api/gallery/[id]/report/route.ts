import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { getSession } from '@/lib/auth';
import Artwork from '@/models/Artwork';
const reasons = ['spam', 'copyright', 'inappropriate', 'harassment', 'other'] as const;
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Sign in to report artwork.' }, { status: 401 });
  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ error: 'Artwork not found.' }, { status: 404 });
  try {
    const body = await request.json() as { reason?: string; details?: string };
    if (!reasons.includes(body.reason as typeof reasons[number])) return NextResponse.json({ error: 'Choose a valid report reason.' }, { status: 400 });
    await connectDB();
    const artwork = await Artwork.findOne({ _id: id, moderationStatus: 'active', authorId: { $ne: session.id } });
    if (!artwork) return NextResponse.json({ error: 'Artwork cannot be reported.' }, { status: 404 });
    const alreadyReported = artwork.reports.some((report: any) => String(report.reporterId) === session.id && report.status === 'open');
    if (alreadyReported) return NextResponse.json({ error: 'You have already reported this artwork.' }, { status: 409 });
    artwork.reports.push({ reporterId: new mongoose.Types.ObjectId(session.id), reason: body.reason, details: typeof body.details === 'string' ? body.details.slice(0, 500) : '' } as never);
    await artwork.save();
    return NextResponse.json({ success: true }, { status: 201 });
  } catch { return NextResponse.json({ error: 'Could not submit report.' }, { status: 503 }); }
}
