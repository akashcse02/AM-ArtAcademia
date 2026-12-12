import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { getAdminSession } from '@/lib/admin';
import User from '@/models/User';
const roles = ['user', 'admin', 'moderator', 'instructor'];
export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await getAdminSession();
  if (!auth.session) return NextResponse.json({ error: auth.error === 'unauthorized' ? 'Sign in required.' : 'Admin access required.' }, { status: auth.error === 'unauthorized' ? 401 : 403 });
  if (auth.role !== 'admin') return NextResponse.json({ error: 'Only administrators can change user roles.' }, { status: 403 });
  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ error: 'User not found.' }, { status: 404 });
  try {
    const body = await request.json() as { role?: string };
    if (!roles.includes(body.role || '')) return NextResponse.json({ error: 'Choose a valid role.' }, { status: 400 });
    if (id === auth.session.id && body.role !== 'admin') return NextResponse.json({ error: 'You cannot remove your own admin access here.' }, { status: 400 });
    const user = await User.findByIdAndUpdate(id, { $set: { role: body.role } }, { new: true }).select('name email role');
    if (!user) return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    return NextResponse.json({ user: { id: String(user._id), name: user.name, email: user.email, role: user.role } });
  } catch { return NextResponse.json({ error: 'Could not update user role.' }, { status: 503 }); }
}
