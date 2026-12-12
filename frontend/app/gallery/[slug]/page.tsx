import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connectDB } from '@/lib/db';
import Artwork from '@/models/Artwork';
import { getSession } from '@/lib/auth';
import GalleryDetail from '@/components/gallery/GalleryDetail';
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try { await connectDB(); const item = await Artwork.findOne({ shareSlug: slug, moderationStatus: 'active' }).select('title description').lean() as any; return item ? { title: item.title, description: item.description || 'An artwork shared with the AM ArtAcademia community.', openGraph: { title: item.title, description: item.description || 'Community artwork', images: [`/gallery/${slug}/opengraph-image`] } } : { title: 'Artwork not found' }; } catch { return { title: 'Community artwork' }; }
}
export default async function GalleryArtworkPage({ params }: Props) {
  const { slug } = await params;
  try {
    await connectDB();
    const [item, session] = await Promise.all([Artwork.findOne({ shareSlug: slug, moderationStatus: 'active' }).lean() as Promise<any>, getSession()]);
    if (!item) notFound();
    return <GalleryDetail artwork={{ id: String(item._id), authorId: String(item.authorId), authorName: item.authorName, title: item.title, description: item.description || '', imageUrl: item.imageUrl || '', imageData: item.imageData || '', tags: item.tags || [], likesCount: item.likes?.length || 0, likedByMe: Boolean(session && item.likes?.some((id: unknown) => String(id) === session.id)), shareSlug: item.shareSlug, createdAt: new Date(item.createdAt).toISOString(), comments: (item.comments || []).map((comment: any) => ({ id: String(comment._id), userName: comment.userName, body: comment.body, createdAt: new Date(comment.createdAt || item.createdAt).toISOString() })) }} />;
  } catch { notFound(); }
}
