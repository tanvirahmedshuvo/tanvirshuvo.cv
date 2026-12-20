import type { Metadata, Viewport } from 'next';
import { Antonio, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const display = Antonio({ subsets: ['latin'], weight: ['300', '400', '600', '700'], variable: '--f-display' });
const body = Inter({ subsets: ['latin'], variable: '--f-body' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['500'], variable: '--f-mono' });

const desc =
  'Md Tanvir Ahmed Shuvo is a motion designer and video editor in Dhaka, Bangladesh, working with clients worldwide. Video ads, motion graphics, SaaS and product promos, explainer videos, YouTube edits and short-form reels. 100% Job Success on Upwork.';

export const metadata: Metadata = {
  metadataBase: new URL('https://tanvirahmedshuvo.com'),
  title: {
    default: 'Freelance Motion Designer & Video Editor | Md Tanvir Ahmed Shuvo',
    template: '%s | Tanvir Shuvo, Motion Designer',
  },
  description: desc,
  applicationName: 'Tanvir Shuvo Portfolio',
  authors: [{ name: 'Md Tanvir Ahmed Shuvo', url: 'https://tanvirahmedshuvo.com/' }],
  creator: 'Md Tanvir Ahmed Shuvo',
  keywords: [
    'motion designer', 'video editor', 'motion graphics designer', 'motion designer Bangladesh', 'video editor Bangladesh',
    'video editor Dhaka', 'freelance video editor', 'freelance motion designer', 'video ads', 'SaaS promo video',
    'product promo video', 'explainer video', 'After Effects animator', 'Premiere Pro editor', 'short-form video editor',
    'YouTube video editor', 'hire motion designer', 'hire video editor', 'motion graphics for SaaS', 'Bangla video editor', 'Md Tanvir Ahmed Shuvo', 'Tanvir Shuvo',
  ],
  category: 'design',
  alternates: { canonical: '/' },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-video-preview': -1, 'max-snippet': -1 } },
  openGraph: {
    title: 'Md Tanvir Ahmed Shuvo | Motion Designer & Video Editor',
    description: 'Video ads, motion graphics, SaaS and product promos, explainers and short-form reels for clients worldwide. 100% Job Success on Upwork.',
    url: 'https://tanvirahmedshuvo.com/',
    siteName: 'Md Tanvir Ahmed Shuvo',
    locale: 'en_US',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Md Tanvir Ahmed Shuvo, motion designer and video editor' }],
    type: 'profile',
  },
  twitter: { card: 'summary_large_image', title: 'Md Tanvir Ahmed Shuvo | Motion Designer & Video Editor', description: desc, images: ['/og.jpg'] },
};

export const viewport: Viewport = { themeColor: '#0a0a0c', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <head>
        {/* If a page cached from an older deploy asks for script files that no longer exist, reload once to get the current page. */}
        <script dangerouslySetInnerHTML={{ __html: `(function(){var k='chunk-retry';function go(){try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1')}catch(e){}location.reload()}addEventListener('error',function(e){var t=e.target;if(t&&t.tagName==='SCRIPT'&&(t.src||'').indexOf('/_next/static/')>-1)go()},true);addEventListener('unhandledrejection',function(e){var r=e.reason;if(r&&/ChunkLoadError|Loading chunk|dynamically imported module|Importing a module script failed/.test((r.name||'')+' '+(r.message||'')))go()});addEventListener('load',function(){setTimeout(function(){if(/This page couldn.t load/.test(document.body&&document.body.innerText||''))return go();try{sessionStorage.removeItem(k)}catch(e){}},2500)})})();` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
