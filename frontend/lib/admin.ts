import { getSession } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import User from '@/models/User';

export async function getAdminSession() {
  const session = await getSession();
  if (!session) return { session: null, role: null, error: 'unauthorized' as const };
  await connectDB();
  const user = await User.findById(session.id).select('role').lean() as { role?: string } | null;
  const role = user?.role || null;
  if (!user || !['admin', 'moderator'].includes(role || '')) return { session: null, role, error: 'forbidden' as const };
  return { session, role, error: null };
}
