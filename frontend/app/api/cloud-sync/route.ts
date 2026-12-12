import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { z } from 'zod';
import { getSession } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Project from '@/models/Project';

const SyncSchema = z.object({
  projectId: z.string().optional(),
  title: z.string().trim().min(1).max(100).default('Untitled artwork'),
  data: z.unknown(),
  baseUpdatedAt: z.string().optional(),
  force: z.boolean().optional().default(false),
});

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  try {
    await connectDB();
    const projects = await Project.find({ userId: session.id }).select('title imageUrl updatedAt createdAt').sort({ updatedAt: -1 }).limit(100).lean() as any[];
    return NextResponse.json({ projects: projects.map((item) => ({ id: String(item._id), title: item.title, imageUrl: item.imageUrl || '', updatedAt: item.updatedAt, createdAt: item.createdAt })) });
  } catch { return NextResponse.json({ error: 'Cloud library is unavailable.' }, { status: 503 }); }
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const parsed = SyncSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid sync document.' }, { status: 400 });
  const body = parsed.data;
  try {
    await connectDB();
    if (body.projectId) {
      if (!mongoose.isValidObjectId(body.projectId)) return NextResponse.json({ error: 'Invalid cloud document ID.' }, { status: 400 });
      const project = await Project.findOne({ _id: body.projectId, userId: session.id });
      if (!project) return NextResponse.json({ error: 'Cloud document not found.' }, { status: 404 });
      const serverUpdatedAt = new Date(project.updatedAt || project.createdAt || 0).toISOString();
      if (!body.force && body.baseUpdatedAt && new Date(body.baseUpdatedAt).toISOString() !== serverUpdatedAt) {
        return NextResponse.json({ conflict: true, error: 'This artwork changed in the cloud after your last sync.', server: { id: String(project._id), title: project.title, data: project.data, updatedAt: serverUpdatedAt } }, { status: 409 });
      }
      project.title = body.title;
      project.data = body.data;
      project.updatedAt = new Date();
      await project.save();
      return NextResponse.json({ ok: true, project: { id: String(project._id), title: project.title, updatedAt: project.updatedAt } });
    }
    const project = await Project.create({ userId: session.id, title: body.title, imageUrl: '', data: body.data, updatedAt: new Date() });
    return NextResponse.json({ ok: true, project: { id: String(project._id), title: project.title, updatedAt: project.updatedAt } }, { status: 201 });
  } catch { return NextResponse.json({ error: 'Could not sync this artwork.' }, { status: 503 }); }
}
