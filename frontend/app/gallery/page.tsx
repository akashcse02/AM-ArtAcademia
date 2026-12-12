import type { Metadata } from 'next';
import GalleryClient from '@/components/gallery/GalleryClient';
export const metadata: Metadata = { title: 'Community Gallery', description: 'Discover and share artwork from the AM ArtAcademia community.' };
export default function GalleryPage() { return <GalleryClient />; }
