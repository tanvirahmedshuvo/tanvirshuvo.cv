import type { Metadata } from 'next';
import Cursor from '../components/Cursor';
import Nav from '../components/Nav';
import VideoLibrary from '../components/VideoLibrary';
import Contact from '../components/Contact';

export const metadata: Metadata = {
  title: 'All videos · Md Tanvir Ahmed Shuvo',
  description: 'Every promo, ad, explainer and short-form reel by motion designer and video editor Md Tanvir Ahmed Shuvo.',
  alternates: { canonical: '/videos/' },
  openGraph: {
    title: 'All videos · Md Tanvir Ahmed Shuvo',
    description: 'Product launches, software ads, explainers, event intros and short-form reels.',
    url: 'https://tanvirshuvo.cv/videos/',
    siteName: 'Md Tanvir Ahmed Shuvo',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Md Tanvir Ahmed Shuvo, motion designer and video editor' }],
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: 'All videos · Md Tanvir Ahmed Shuvo', images: ['/og.jpg'] },
};

export default function Videos() {
  return (
    <>
      <Cursor />
      <Nav home={false} />
      <main>
        <VideoLibrary />
        <Contact />
      </main>
    </>
  );
}
