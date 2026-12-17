import type { Metadata, Viewport } from 'next';
import { Antonio, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const display = Antonio({ subsets: ['latin'], weight: ['300', '400', '600', '700'], variable: '--f-display' });
const body = Inter({ subsets: ['latin'], variable: '--f-body' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['500'], variable: '--f-mono' });

export const metadata: Metadata = {
  metadataBase: new URL('https://tanvirshuvo.cv'),
  title: 'Tanvir Shuvo — Motion designer & video editor',
  description:
    'Md Tanvir Ahmed Shuvo: motion designer and video editor in Dhaka, freelancing on Upwork since 2022. Motion graphics, product promos, short-form reels and social creatives.',
  alternates: { canonical: '/' },
  icons: { icon: '/me-cut.webp' },
  openGraph: {
    title: 'Tanvir Shuvo — Motion designer & video editor',
    description: 'Motion graphics, product promos, short-form reels and social creatives, made in Dhaka.',
    url: 'https://tanvirshuvo.cv/',
    images: ['/work/proofwp.webp'],
    type: 'website',
  },
};

export const viewport: Viewport = { themeColor: '#0a0a0c', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
