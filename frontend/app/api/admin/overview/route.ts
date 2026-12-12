import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin';
import User from '@/models/User';
import Project from '@/models/Project';
import Artwork from '@/models/Artwork';
import Contest from '@/models/Contest';

export async function GET() {
  const auth = await getAdminSession();
  if (!auth.session) return NextResponse.json({ error: auth.error === 'unauthorized' ? 'Sign in required.' : 'Admin access required.' }, { status: auth.error === 'unauthorized' ? 401 : 403 });
  try {
    const [users, projects, artworks, openReports, contests, recentUsers, recentArtworks] = await Promise.all([
      User.countDocuments(), Project.countDocuments(), Artwork.countDocuments(), Artwork.countDocuments({ 'reports.status': 'open' }), Contest.countDocuments(),
      User.find().select('name email role createdAt').sort({ createdAt: -1 }).limit(12).lean(),
      Artwork.find().select('title authorName moderationStatus createdAt reports').sort({ createdAt: -1 }).limit(12).lean(),
    ]);
    return NextResponse.json({ stats: { users, projects, artworks, openReports, contests }, users: recentUsers.map((u: any) => ({ id: String(u._id), name: u.name, email: u.email, role: u.role, createdAt: u.createdAt })), artworks: recentArtworks.map((a: any) => ({ id: String(a._id), title: a.title, authorName: a.authorName, moderationStatus: a.moderationStatus, createdAt: a.createdAt, openReports: (a.reports || []).filter((r: any) => r.status === 'open').length })) });
  } catch { return NextResponse.json({ error: 'Admin data is unavailable.' }, { status: 503 }); }
}
