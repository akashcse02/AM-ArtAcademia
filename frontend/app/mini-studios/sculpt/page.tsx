import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
const SculptTextureStudio = dynamic(() => import('@/components/mini-studios/SculptTextureStudio'), { ssr: false, loading: () => <div className="page-wrap">Preparing the sculpting workbench…</div> });
export const metadata: Metadata = { title: '3D Sculpt & Texture Studio', description: 'Sculpt a high-resolution mesh and paint its surface texture.' };
export default function SculptPage() { return <SculptTextureStudio/>; }
