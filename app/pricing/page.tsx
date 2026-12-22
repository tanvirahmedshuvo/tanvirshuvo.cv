import type { Metadata } from 'next';
import Cursor from '../components/Cursor';
import Nav from '../components/Nav';
import Pricing from '../components/Pricing';
import WorkRules from '../components/WorkRules';
import Contact from '../components/Contact';
import { prices, usd } from '../data';

const title = 'Video editing prices: calculate your project';
const description = `Work out your own price: Shorts and Reels ${usd(prices.short)} each, YouTube and video editing ${usd(prices.minute)} per minute, SaaS motion video ${usd(prices.saas)}. First-project prices, no hidden charges.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/pricing/' },
  openGraph: {
    title: 'Pricing · Md Tanvir Ahmed Shuvo',
    description,
    url: 'https://tanvirahmedshuvo.com/pricing/',
    siteName: 'Md Tanvir Ahmed Shuvo',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Md Tanvir Ahmed Shuvo, motion designer and video editor' }],
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: 'Pricing · Md Tanvir Ahmed Shuvo', description, images: ['/og.jpg'] },
};

export default function PricingPage() {
  return (
    <>
      <Cursor />
      <Nav home={false} page="/pricing/" />
      <main id="main">
        <Pricing />
        <WorkRules />
        <Contact />
      </main>
    </>
  );
}
