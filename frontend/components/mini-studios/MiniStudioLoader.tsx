'use client';
import dynamic from 'next/dynamic';
const MiniStudioEditor = dynamic(() => import('@/components/mini-studios/MiniStudioEditor'), { ssr: false, loading: () => <div className="mini-studio-loading">Preparing the 3D workbench…</div> });
export default function MiniStudioLoader() { return <MiniStudioEditor />; }
