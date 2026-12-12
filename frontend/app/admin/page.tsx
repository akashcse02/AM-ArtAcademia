import { getSession } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { redirect } from 'next/navigation';
import AdminDashboard from '@/components/admin/AdminDashboard';
export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect('/account');
  try {
    await connectDB();
    const user = await User.findById(session.id).select('role').lean() as { role?: string } | null;
    if (!user || !['admin', 'moderator'].includes(user.role || '')) return <div className="page-wrap"><h1>Admin access required</h1><p>This account does not have the admin or moderator role.</p></div>;
    return <AdminDashboard canManageRoles={user.role === 'admin'} />;
  } catch { return <div className="page-wrap"><h1>Database unavailable</h1><p>Start MongoDB and refresh this page.</p></div>; }
}
