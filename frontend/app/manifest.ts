import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'AM ArtAcademia',
    short_name: 'AM Art',
    description: 'The Paper & Ink Studio — draw, colour, learn and play.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F6F0E4',
    theme_color: '#F6F0E4',
    icons: [
      { src: '/pwa/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/pwa/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/pwa/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
