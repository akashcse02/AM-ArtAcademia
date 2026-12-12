import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Providers } from '@/components/Providers';
import { AppShell } from '@/components/AppShell';

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'AM ArtAcademia — The Paper & Ink Studio',
    template: '%s · AM ArtAcademia',
  },
  description: 'A hand-crafted creative playground to draw, colour, learn and play.',
  applicationName: 'AM ArtAcademia',
  keywords: ['AM ArtAcademia', 'drawing studio', 'colouring book', 'art lessons', 'creative playground'],
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [{ url: '/brand/favicon.svg', type: 'image/svg+xml' }],
    shortcut: ['/brand/favicon.svg'],
    apple: [{ url: '/pwa/icon-192.png', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    siteName: 'AM ArtAcademia',
    title: 'AM ArtAcademia — The Paper & Ink Studio',
    description: 'Draw · Colour · Learn · Play',
    images: [{ url: '/social/og-image.png', width: 1200, height: 630, alt: 'AM ArtAcademia — The Paper & Ink Studio' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AM ArtAcademia — The Paper & Ink Studio',
    description: 'Draw · Colour · Learn · Play',
    images: ['/social/twitter-card.png'],
  },
};

export const viewport: Viewport = {
  themeColor: '#F6F0E4',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn" data-theme="paper" suppressHydrationWarning>
      <body>
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
