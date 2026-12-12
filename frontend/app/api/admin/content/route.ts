import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin';
import ContentOverride from '@/models/ContentOverride';
import manifest from '@/lib/coloring/manifest.json';

const lessonItems = [
  { id: 'shapes', title: 'See shapes everywhere' }, { id: 'palette', title: 'Build a colour palette' },
  { id: 'gradients', title: 'Smooth gradients' }, { id: 'light', title: 'Light and shadow' },
  { id: 'composition', title: 'Composition that guides the eye' },
];

export async function GET() {
  const auth = await getAdminSession();
  if (!auth.session) return NextResponse.json({ error: auth.error === 'unauthorized' ? 'Sign in required.' : 'Admin access required.' }, { status: auth.error === 'unauthorized' ? 401 : 403 });
  try {
    const overrides = await ContentOverride.find().lean() as any[];
    const status = new Map(overrides.map((item) => [`${item.contentType}:${item.contentId}`, item.enabled]));
    return NextResponse.json({
      templates: (manifest as any[]).map((item) => ({ id: item.id, title: item.title, category: item.category, enabled: status.get(`template:${item.id}`) !== false })),
      lessons: lessonItems.map((item) => ({ ...item, enabled: status.get(`lesson:${item.id}`) !== false })),
    });
  } catch { return NextResponse.json({ error: 'Content list is unavailable.' }, { status: 503 }); }
}

export async function PATCH(request: NextRequest) {
  const auth = await getAdminSession();
  if (!auth.session) return NextResponse.json({ error: auth.error === 'unauthorized' ? 'Sign in required.' : 'Admin access required.' }, { status: auth.error === 'unauthorized' ? 401 : 403 });
  try {
    const body = await request.json() as { contentType?: string; contentId?: string; enabled?: boolean };
    const validTemplate = body.contentType === 'template' && (manifest as any[]).some((item) => item.id === body.contentId);
    const validLesson = body.contentType === 'lesson' && lessonItems.some((item) => item.id === body.contentId);
    if ((!validTemplate && !validLesson) || typeof body.enabled !== 'boolean') return NextResponse.json({ error: 'Invalid content setting.' }, { status: 400 });
    if (body.enabled === false) {
      const total = body.contentType === 'template' ? (manifest as any[]).length : lessonItems.length;
      const disabledCount = await ContentOverride.countDocuments({ contentType: body.contentType, enabled: false });
      const alreadyDisabled = await ContentOverride.findOne({ contentType: body.contentType, contentId: body.contentId, enabled: false }).lean();
      if (!alreadyDisabled && disabledCount >= total - 1) return NextResponse.json({ error: 'At least one item in this content group must remain visible.' }, { status: 400 });
    }
    await ContentOverride.findOneAndUpdate({ contentType: body.contentType, contentId: body.contentId }, { $set: { enabled: body.enabled, updatedBy: auth.session.id } }, { upsert: true, new: true, runValidators: true });
    return NextResponse.json({ success: true, contentType: body.contentType, contentId: body.contentId, enabled: body.enabled });
  } catch { return NextResponse.json({ error: 'Could not update content setting.' }, { status: 503 }); }
}
