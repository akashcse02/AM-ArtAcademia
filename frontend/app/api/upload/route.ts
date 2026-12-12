import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { uploadImage } from '@/lib/cloudinary';
export const runtime = 'nodejs';
export async function POST(req: NextRequest) { const session = await getSession(); if (!session) return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
  try { const { dataUrl } = await req.json(); if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/') || dataUrl.length > 8_000_000) return NextResponse.json({ error: 'Invalid image or image exceeds 6 MB' }, { status: 400 });
    const result = await uploadImage(dataUrl); return NextResponse.json(result);
  } catch (e: any) { return NextResponse.json({ error: e.message || 'Upload failed' }, { status: 503 }); }
}
