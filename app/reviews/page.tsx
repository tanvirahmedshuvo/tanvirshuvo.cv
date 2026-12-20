import type { Metadata } from 'next';
import Cursor from '../components/Cursor';
import Nav from '../components/Nav';
import ReviewsPage from '../components/ReviewsPage';
import Contact from '../components/Contact';

export const metadata: Metadata = {
  title: 'Client reviews: motion design & video editing',
  description: 'Reviews from clients of motion designer and video editor Md Tanvir Ahmed Shuvo. Worked together? Leave a review.',
  alternates: { canonical: '/reviews/' },
  openGraph: {
    title: 'Client reviews · Md Tanvir Ahmed Shuvo',
    description: 'What clients say about working with Tanvir, and a place to leave your own review.',
    url: 'https://tanvirahmedshuvo.com/reviews/',
    siteName: 'Md Tanvir Ahmed Shuvo',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Md Tanvir Ahmed Shuvo, motion designer and video editor' }],
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: 'Client reviews · Md Tanvir Ahmed Shuvo', images: ['/og.jpg'] },
};

export default function Reviews() {
  return (
    <>
      <Cursor />
      <Nav home={false} page="/reviews/" />
      <main id="main">
        <ReviewsPage />
        <Contact />
      </main>
    </>
  );
}
