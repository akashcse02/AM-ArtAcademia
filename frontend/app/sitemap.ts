import type { MetadataRoute } from 'next';

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/studio', '/coloring', '/games', '/games/arcade', '/academy', '/mini-studios', '/gallery'].map((path) => ({
    url: new URL(path, baseUrl).toString(),
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : 0.6,
  }));
}
