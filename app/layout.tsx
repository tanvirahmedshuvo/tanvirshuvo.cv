import type { Metadata, Viewport } from 'next';
import { Antonio, Inter, JetBrains_Mono } from 'next/font/google';
import Still from './components/Still';
import './globals.css';
import './light.css';
import './light-extra.css';

const display = Antonio({ subsets: ['latin'], weight: ['300', '400', '600', '700'], variable: '--f-display', fallback: ['Antonio Local'] });
const body = Inter({ subsets: ['latin'], variable: '--f-body', fallback: ['Inter Local', 'sans-serif'] });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['500'], variable: '--f-mono', fallback: ['Mono Local', 'monospace'] });

const GA_ID = 'G-YLQ15YN16W';

const desc =
  'Freelance motion designer & video editor in Dhaka: video ads, YouTube videos, SaaS promos and reels for clients worldwide. 100% Job Success on Upwork.';

export const metadata: Metadata = {
  metadataBase: new URL('https://tanvirahmedshuvo.com'),
  title: {
    default: 'Freelance Motion Designer & Video Editor | Tanvir Shuvo',
    template: '%s | Tanvir Shuvo',
  },
  description: desc,
  applicationName: 'Tanvir Shuvo Portfolio',
  authors: [{ name: 'Md Tanvir Ahmed Shuvo', url: 'https://tanvirahmedshuvo.com/' }],
  creator: 'Md Tanvir Ahmed Shuvo',
  keywords: [
    'motion designer', 'video editor', 'motion graphics designer', 'motion designer Bangladesh', 'video editor Bangladesh',
    'video editor Dhaka', 'freelance video editor', 'freelance motion designer', 'video ads', 'SaaS promo video',
    'product promo video', 'explainer video', 'After Effects animator', 'Premiere Pro editor', 'short-form video editor',
    'YouTube video editor', 'long-form video editor', 'hire motion designer', 'hire video editor', 'motion graphics for SaaS', 'Bangla video editor', 'Md Tanvir Ahmed Shuvo', 'Tanvir Shuvo',
  ],
  category: 'design',
  alternates: { canonical: '/' },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-video-preview': -1, 'max-snippet': -1 } },
  openGraph: {
    title: 'Md Tanvir Ahmed Shuvo | Motion Designer & Video Editor',
    description: 'Video ads, motion graphics, SaaS and product promos, YouTube videos and short-form reels for clients worldwide. 100% Job Success on Upwork.',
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
        {/* Light / dark: apply the visitor's saved choice before the first paint (dark is the default). */}
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem('theme');if(t==='light'||(!t&&matchMedia('(prefers-color-scheme: light)').matches)){document.documentElement.classList.add('light');document.documentElement.style.colorScheme='light'}}catch(e){}` }} />
        {/* If a page cached from an older deploy asks for script files that no longer exist, reload once to get the current page. */}
        <script dangerouslySetInnerHTML={{ __html: `(function(){var k='chunk-retry';function go(){try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1')}catch(e){}location.reload()}addEventListener('error',function(e){var t=e.target;if(t&&t.tagName==='SCRIPT'&&(t.src||'').indexOf('/_next/static/')>-1)go()},true);addEventListener('unhandledrejection',function(e){var r=e.reason;if(r&&/ChunkLoadError|Loading chunk|dynamically imported module|Importing a module script failed/.test((r.name||'')+' '+(r.message||'')))go()});addEventListener('load',function(){setTimeout(function(){if(/This page couldn.t load/.test(document.body&&document.body.innerText||''))return go();try{sessionStorage.removeItem(k)}catch(e){}},2500)})})();` }} />
        {/* Google Analytics. The script loads after the page has finished, so it never slows the first view.
            Video plays with sound are sent as video_start, once per video per visit. */}
        <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}');(function(){function load(){var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${GA_ID}';document.head.appendChild(s)}if(document.readyState==='complete')setTimeout(load,1);else addEventListener('load',function(){setTimeout(load,1)});var seen={};document.addEventListener('play',function(e){var v=e.target;if(!(v instanceof HTMLMediaElement)||v.muted)return;var src=(v.currentSrc||v.src||'').split('/').pop().split('?')[0];if(!src||seen[src])return;seen[src]=1;gtag('event','video_start',{video_title:(v.getAttribute('aria-label')||src.replace('.mp4','')).replace(/ video$/,''),page_path:location.pathname})},true)})();` }} />
      </head>
      <body>{children}<Still /></body>
    </html>
  );
}
