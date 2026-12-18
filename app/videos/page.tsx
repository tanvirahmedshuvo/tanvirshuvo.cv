import type { Metadata } from 'next';
import Cursor from '../components/Cursor';
import Nav from '../components/Nav';
import VideoLibrary from '../components/VideoLibrary';
import Contact from '../components/Contact';
import { reels, works } from '../data';

const base = 'https://tanvirshuvo.cv';
/** "1:07" -> "PT1M7S" */
const iso = (t: string) => { const [m, s] = t.split(':').map(Number); return `PT${m}M${s}S`; };
/** Lets search engines list each video, with its thumbnail and length. */
const videoList = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Video portfolio of Md Tanvir Ahmed Shuvo',
  itemListElement: [...works, ...reels].map((v, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: {
      '@type': 'VideoObject',
      name: `${v.title}: ${v.client}`,
      description: v.blurb,
      thumbnailUrl: base + v.poster,
      contentUrl: base + v.src,
      uploadDate: '2026-12-16T12:00:00+06:00',
      duration: iso(v.length),
      creator: { '@type': 'Person', name: 'Md Tanvir Ahmed Shuvo', url: base + '/' },
      keywords: v.tags.join(', '),
    },
  })),
};

export const metadata: Metadata = {
  title: 'Video portfolio: ads, SaaS promos, motion graphics & reels',
  description: 'Video portfolio of motion designer and video editor Md Tanvir Ahmed Shuvo: video ads, SaaS and product promos, motion graphics, event promos and short-form reels.',
  alternates: { canonical: '/videos/' },
  openGraph: {
    title: 'Video portfolio · Md Tanvir Ahmed Shuvo',
    description: 'Product launches, software ads, explainers, event intros and short-form reels.',
    url: 'https://tanvirshuvo.cv/videos/',
    siteName: 'Md Tanvir Ahmed Shuvo',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Md Tanvir Ahmed Shuvo, motion designer and video editor' }],
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: 'Video portfolio · Md Tanvir Ahmed Shuvo', images: ['/og.jpg'] },
};

export default function Videos() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(videoList) }} />
      <Cursor />
      <Nav home={false} />
      <main id="main">
        <VideoLibrary />
        <Contact />
      </main>
    </>
  );
}
