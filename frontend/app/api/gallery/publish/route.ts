import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { getSession } from '@/lib/auth';
import Project from '@/models/Project';
import Artwork from '@/models/Artwork';
import { randomUUID } from 'node:crypto';

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Sign in to publish your artwork.' }, { status: 401 });
  try {
    const body = await request.json() as { projectId?: string; title?: string; description?: string; tags?: unknown };
    if (!body.projectId || !mongoose.Types.ObjectId.isValid(body.projectId)) return NextResponse.json({ error: 'Choose a valid saved artwork.' }, { status: 400 });
    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 100) : '';
    const description = typeof body.description === 'string' ? body.description.trim().slice(0, 600) : '';
    if (title.length < 2) return NextResponse.json({ error: 'Artwork title must contain at least 2 characters.' }, { status: 400 });
    const tags = Array.isArray(body.tags) ? [...new Set(body.tags.filter((tag): tag is string => typeof tag === 'string').map((tag) => tag.trim().toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24)).filter(Boolean))].slice(0, 8) : [];
    await connectDB();
    const project = await Project.findOne({ _id: body.projectId, userId: session.id }).lean() as any;
    if (!project) return NextResponse.json({ error: 'Saved artwork was not found in your account.' }, { status: 404 });
    const candidateUrl = typeof project.imageUrl === 'string' ? project.imageUrl : '';
    const imageUrl = /^https:\/\/res\.cloudinary\.com\/[a-zA-Z0-9_-]+\/image\/upload\//.test(candidateUrl) ? candidateUrl : '';
    const canvas = typeof project.data?.canvas === 'string' && project.data.canvas.startsWith('data:image/') && project.data.canvas.length <= 8_000_000 ? project.data.canvas : '';
    if (!imageUrl && !canvas) return NextResponse.json({ error: 'This saved project has no publishable image. Save an artwork from Drawing Studio first.' }, { status: 400 });
    const artwork = await Artwork.create({
      authorId: session.id, authorName: session.name || 'AM Artist', sourceProjectId: project._id,
      title, description, imageUrl, imageData: imageUrl ? '' : canvas, tags,
      shareSlug: randomUUID().replace(/-/g, '').slice(0, 18), moderationStatus: 'active',
    });
    return NextResponse.json({ artwork: { id: String(artwork._id), shareSlug: artwork.shareSlug, title: artwork.title } }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Could not publish this artwork. Please try again.' }, { status: 503 });
  }
}
