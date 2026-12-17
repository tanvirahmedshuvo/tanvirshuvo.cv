import type { Metadata, Viewport } from 'next';
import { Antonio, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const display = Antonio({ subsets: ['latin'], weight: ['300', '400', '600', '700'], variable: '--f-display' });
const body = Inter({ subsets: ['latin'], variable: '--f-body' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['500'], variable: '--f-mono' });

export const metadata: Metadata = {
  metadataBase: new URL('https://tanvirshuvo.cv'),
  title: 'Md Tanvir Ahmed Shuvo — Motion designer & video editor',
  description:
    'Md Tanvir Ahmed Shuvo: motion designer and video editor in Dhaka, freelancing on Upwork since 2022. Video ads, motion graphics, product promos, short-form reels and social creatives.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Md Tanvir Ahmed Shuvo — Motion designer & video editor',
    description: 'Video ads, motion graphics, product promos, short-form reels and social creatives for international clients. 100% Job Success on Upwork.',
    url: 'https://tanvirshuvo.cv/',
    siteName: 'Md Tanvir Ahmed Shuvo',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Md Tanvir Ahmed Shuvo, motion designer and video editor' }],
    type: 'website',
  },
  twitter: { card: 'summary_large_image', images: ['/og.jpg'] },
};

export const viewport: Viewport = { themeColor: '#0a0a0c', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
