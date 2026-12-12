import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSession } from '@/lib/auth';
import Project from '@/models/Project';
export async function GET() { const session = await getSession(); if (!session) return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
  try { await connectDB(); const projects = await Project.find({ userId: session.id }).sort({ updatedAt: -1 }).limit(100).lean(); return NextResponse.json({ projects }); } catch { return NextResponse.json({ error: 'Database unavailable' }, { status: 503 }); }
}
export async function POST(req: NextRequest) { const session = await getSession(); if (!session) return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
  try { const body = await req.json(); if (typeof body.title !== 'string' || body.title.length > 100) return NextResponse.json({ error: 'Invalid title' }, { status: 400 });
    await connectDB(); const project = await Project.create({ userId: session.id, title: body.title || 'Untitled artwork', imageUrl: body.imageUrl || '', data: body.data || {} }); return NextResponse.json({ project }, { status: 201 });
  } catch { return NextResponse.json({ error: 'Could not save project' }, { status: 503 }); }
}
