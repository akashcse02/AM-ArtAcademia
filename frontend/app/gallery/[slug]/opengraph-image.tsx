import { ImageResponse } from 'next/og';
import { connectDB } from '@/lib/db';
import Artwork from '@/models/Artwork';
export const runtime = 'nodejs';
export const alt = 'AM ArtAcademia community artwork';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
type Props = { params: Promise<{ slug: string }> };
export default async function OpenGraphImage({ params }: Props) {
  const { slug } = await params;
  let title = 'A creation from the AM ArtAcademia community';
  let author = 'AM ArtAcademia artist';
  let image = '';
  try {
    await connectDB();
    const artwork = await Artwork.findOne({ shareSlug: slug, moderationStatus: 'active' }).select('title authorName imageUrl imageData').lean() as any;
    if (artwork) { title = artwork.title; author = artwork.authorName; image = artwork.imageUrl || artwork.imageData || ''; }
  } catch { /* retain the branded fallback card */ }
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', padding: 42, background: '#f6f0e4', color: '#292720', fontFamily: 'sans-serif' }}>
      <div style={{ width: '100%', height: '100%', display: 'flex', border: '2px solid #d9cbb6', borderRadius: 28, overflow: 'hidden', background: '#fffaf1' }}>
        <div style={{ width: '55%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 48 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, color: '#c85b3d', fontSize: 24, fontWeight: 800, letterSpacing: 3 }}><span style={{ fontSize: 44, letterSpacing: -5 }}>AM</span><span>ARTACADEMIA</span></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}><div style={{ color: '#8d795d', fontSize: 17, letterSpacing: 4, fontWeight: 700 }}>COMMUNITY ARTWORK</div><div style={{ fontSize: 54, lineHeight: 1.05, fontWeight: 700, letterSpacing: -2 }}>{title.slice(0, 80)}</div><div style={{ color: '#766d61', fontSize: 23 }}>Created by {author}</div></div>
          <div style={{ color: '#8d795d', fontSize: 17, letterSpacing: 2 }}>DRAW · COLOUR · LEARN · PLAY</div>
        </div>
        <div style={{ width: '45%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: '#ece2d1' }}>{image ? <img src={image} style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 18 }} /> : <div style={{ width: 250, height: 250, borderRadius: '50%', border: '5px solid #c85b3d', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c85b3d', fontSize: 86, fontWeight: 800 }}>AM</div>}</div>
      </div>
    </div>,
    { ...size },
  );
}
