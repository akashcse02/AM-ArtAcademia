import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { getAdminSession } from '@/lib/admin';
import Artwork from '@/models/Artwork';
export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await getAdminSession();
  if (!auth.session) return NextResponse.json({ error: auth.error === 'unauthorized' ? 'Sign in required.' : 'Moderator access required.' }, { status: auth.error === 'unauthorized' ? 401 : 403 });
  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ error: 'Artwork not found.' }, { status: 404 });
  try {
    const body = await request.json() as { moderationStatus?: string };
    if (!['active', 'hidden', 'removed'].includes(body.moderationStatus || '')) return NextResponse.json({ error: 'Invalid moderation status.' }, { status: 400 });
    const artwork = await Artwork.findByIdAndUpdate(id, { $set: { moderationStatus: body.moderationStatus, ...(body.moderationStatus !== 'active' ? { 'reports.$[report].status': 'reviewed' } : {}) } }, { new: true, arrayFilters: body.moderationStatus !== 'active' ? [{ 'report.status': 'open' }] : undefined }).select('title moderationStatus');
    if (!artwork) return NextResponse.json({ error: 'Artwork not found.' }, { status: 404 });
    return NextResponse.json({ artwork: { id: String(artwork._id), title: artwork.title, moderationStatus: artwork.moderationStatus } });
  } catch { return NextResponse.json({ error: 'Could not update artwork status.' }, { status: 503 }); }
}
