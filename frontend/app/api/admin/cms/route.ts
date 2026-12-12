import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { z } from 'zod';
import { getSession } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import CmsContent from '@/models/CmsContent';

const CreateSchema = z.object({ contentType: z.enum(['lesson','template','game','badge']), slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), title: z.string().trim().min(2).max(120), description: z.string().max(1000).default(''), body: z.unknown().default({}), tags: z.array(z.string().trim().max(32)).max(12).default([]), status: z.enum(['draft','published','archived']).default('draft') });
async function cmsAuth() {
  const session = await getSession(); if (!session) return { session: null, role: null, status: 401 };
  await connectDB(); const user = await User.findById(session.id).select('role').lean() as { role?: string } | null;
  if (!user || !['admin','moderator','instructor'].includes(user.role || '')) return { session: null, role: null, status: 403 };
  return { session, role: user.role || 'user', status: 200 };
}
export async function GET() {
  const auth = await cmsAuth(); if (!auth.session) return NextResponse.json({ error: 'CMS access required.' }, { status: auth.status });
  try { const entries = await CmsContent.find().sort({ updatedAt: -1 }).limit(500).lean() as any[]; return NextResponse.json({ entries: entries.map((item) => ({ id: String(item._id), contentType: item.contentType, slug: item.slug, title: item.title, description: item.description, body: item.body, tags: item.tags, status: item.status, updatedAt: item.updatedAt })) }); }
  catch { return NextResponse.json({ error: 'CMS library unavailable.' }, { status: 503 }); }
}
export async function POST(request: NextRequest) {
  const auth = await cmsAuth(); if (!auth.session) return NextResponse.json({ error: 'CMS access required.' }, { status: auth.status });
  const parsed = CreateSchema.safeParse(await request.json().catch(() => null)); if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid content.' }, { status: 400 });
  if (auth.role === 'instructor' && parsed.data.contentType !== 'lesson') return NextResponse.json({ error: 'Instructors can create lesson content only.' }, { status: 403 });
  try { const entry = await CmsContent.create({ ...parsed.data, createdBy: new mongoose.Types.ObjectId(auth.session.id), updatedBy: new mongoose.Types.ObjectId(auth.session.id) }); return NextResponse.json({ id: String(entry._id), title: entry.title }, { status: 201 }); }
  catch (error) { const duplicate = error instanceof Error && error.message.includes('duplicate'); return NextResponse.json({ error: duplicate ? 'This content slug already exists.' : 'Could not create CMS entry.' }, { status: duplicate ? 409 : 503 }); }
}
