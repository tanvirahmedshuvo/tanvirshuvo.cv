import type { Metadata } from 'next';
import Cursor from '../components/Cursor';
import Nav from '../components/Nav';
import HookGame from '../components/HookGame';
import Contact from '../components/Contact';

const title = 'Can you spot the hook? A 1-minute video game';
const description = 'Two openings, one real ad. Guess which first 3 seconds the video editor really used, and learn 5 video hooks you can use yourself. Free, no sign-up.';
const img = { url: '/og-hook.jpg', width: 1200, height: 630, alt: 'Can you spot the hook? Two video openings, A and B' };

export const metadata: Metadata = {
  title: 'Spot the hook: a 1-minute video hook game',
  description,
  alternates: { canonical: '/hook-game/' },
  openGraph: { title, description, url: 'https://tanvirahmedshuvo.com/hook-game/', siteName: 'Md Tanvir Ahmed Shuvo', images: [img], type: 'website' },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-hook.jpg'] },
};

export default function HookGamePage() {
  return (
    <>
      <Cursor />
      <Nav home={false} page="/hook-game/" />
      <main id="main">
        <HookGame />
        <Contact />
      </main>
    </>
  );
}
