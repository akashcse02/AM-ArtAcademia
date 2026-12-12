import type { Metadata } from 'next';
import CloudSyncPanel from '@/components/CloudSyncPanel';
export const metadata: Metadata = { title: 'Cloud Studio Library', description: 'Sync artwork and resolve local/cloud changes.' };
export default function SyncPage() { return <CloudSyncPanel/>; }
