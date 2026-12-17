import type { Metadata } from 'next';
import Cursor from '../components/Cursor';
import Nav from '../components/Nav';
import VideoLibrary from '../components/VideoLibrary';
import Contact from '../components/Contact';

export const metadata: Metadata = {
  title: 'All videos · Md Tanvir Ahmed Shuvo',
  description: 'Every promo, ad, explainer and short-form reel by motion designer and video editor Md Tanvir Ahmed Shuvo.',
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
