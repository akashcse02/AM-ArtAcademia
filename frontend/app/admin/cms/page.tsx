import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import CmsWorkspace from '@/components/admin/CmsWorkspace';
export const metadata: Metadata = { title: 'Studio CMS', description: 'Manage lessons, templates, games and achievement badges.' };
export default async function CmsPage(){const session=await getSession();if(!session)redirect('/account');try{await connectDB();const user=await User.findById(session.id).select('role').lean() as {role?:string}|null;if(!user||!['admin','moderator','instructor'].includes(user.role||''))return <div className="page-wrap"><h1>CMS access required</h1></div>;return <CmsWorkspace/>;}catch{return <div className="page-wrap"><h1>CMS database unavailable</h1></div>;}}
