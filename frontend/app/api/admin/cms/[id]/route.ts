import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { z } from 'zod';
import { getSession } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import CmsContent from '@/models/CmsContent';
const UpdateSchema = z.object({ title: z.string().trim().min(2).max(120).optional(), slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(), description: z.string().max(1000).optional(), body: z.unknown().optional(), tags: z.array(z.string().trim().max(32)).max(12).optional(), status: z.enum(['draft','published','archived']).optional() });
async function auth() { const session = await getSession(); if (!session) return { session: null, role: null, status: 401 }; await connectDB(); const user = await User.findById(session.id).select('role').lean() as { role?: string } | null; if (!user || !['admin','moderator','instructor'].includes(user.role || '')) return { session: null, role: null, status: 403 }; return { session, role: user.role || 'user', status: 200 }; }
export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const authUser = await auth(); if (!authUser.session) return NextResponse.json({ error: 'CMS access required.' }, { status: authUser.status });
  const { id } = await context.params; if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: 'Invalid content ID.' }, { status: 400 });
  const parsed = UpdateSchema.safeParse(await request.json().catch(() => null)); if (!parsed.success) return NextResponse.json({ error: 'Invalid CMS update.' }, { status: 400 });
  try { const entry = await CmsContent.findById(id); if (!entry) return NextResponse.json({ error: 'Content not found.' }, { status: 404 }); if (authUser.role === 'instructor' && entry.contentType !== 'lesson') return NextResponse.json({ error: 'Instructors can edit lesson content only.' }, { status: 403 }); Object.assign(entry, parsed.data, { updatedBy: authUser.session.id }); await entry.save(); return NextResponse.json({ ok: true, id: String(entry._id), status: entry.status }); }
  catch { return NextResponse.json({ error: 'Could not update CMS entry.' }, { status: 503 }); }
}
export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const authUser = await auth(); if (!authUser.session) return NextResponse.json({ error: 'CMS access required.' }, { status: authUser.status }); if (authUser.role !== 'admin') return NextResponse.json({ error: 'Only an admin can delete CMS content.' }, { status: 403 });
  const { id } = await context.params; if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: 'Invalid content ID.' }, { status: 400 });
  try { await CmsContent.findByIdAndDelete(id); return NextResponse.json({ ok: true }); } catch { return NextResponse.json({ error: 'Could not delete CMS entry.' }, { status: 503 }); }
}
