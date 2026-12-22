import type { Metadata } from 'next';
import Cursor from '../components/Cursor';
import Nav from '../components/Nav';
import VideoLibrary from '../components/VideoLibrary';
import Contact from '../components/Contact';
import { reels, works } from '../data';

const base = 'https://tanvirahmedshuvo.com';
/** Points search engines at each video's own watch page. */
const videoList = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Video portfolio of Md Tanvir Ahmed Shuvo',
  itemListElement: [...works, ...reels].map((v, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: `${v.title}: ${v.client}`,
    url: `${base}/videos/${v.slug}/`,
  })),
};

export const metadata: Metadata = {
  title: 'Video portfolio: ads, promos & motion graphics',
  description: 'Video portfolio of motion designer and video editor Md Tanvir Ahmed Shuvo: video ads, SaaS and product promos, motion graphics, YouTube edits, event promos and short-form reels.',
  alternates: { canonical: '/videos/' },
  openGraph: {
    title: 'Video portfolio · Md Tanvir Ahmed Shuvo',
    description: 'Product launches, software ads, explainers, event intros and short-form reels.',
    url: 'https://tanvirahmedshuvo.com/videos/',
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
