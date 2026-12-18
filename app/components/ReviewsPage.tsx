'use client';
import Reveal from './Reveal';
import Label from './Label';
import ReviewForm from './ReviewForm';
import { ReviewCards, ReviewSummary, useReviews } from './Reviews';
import { links } from '../data';

export default function ReviewsPage() {
  const list = useReviews();
  return (
    <>
      <section className="rv-hero sec">
        <Reveal><Label>Reviews</Label></Reveal>
        <Reveal as="h2" delay={0.05}>Worked with me? Leave a review.</Reveal>
        <Reveal as="p" delay={0.1}>A few honest words about our project help the next client decide. It takes about a minute, and I read every one.</Reveal>
      </section>
      <section className="rv-write" id="write">
        <ReviewForm />
        <aside className="rv-how">
          <span className="mono rv-how-k">How it works</span>
          <ol>
            <li><b>Write</b><span>Rate the project and say a few words: what we made and how it went.</span></li>
            <li><b>I check it</b><span>I confirm it&rsquo;s from a real client. Your email is never shown.</span></li>
            <li><b>It goes live</b><span>Your review appears on this page and on the homepage.</span></li>
          </ol>
          <p>Hired me on Upwork? You can also leave feedback there.</p>
          <a className="rv-upwork" href={links.upwork} target="_blank" rel="noopener"><b>100%</b> Job Success on Upwork<span>↗</span></a>
        </aside>
      </section>
      <section className="reviews sec" id="all">
        <div className="head-row">
          <Reveal><Label>From clients</Label></Reveal>
          <Reveal as="h2" delay={0.05}>What clients say</Reveal>
        </div>
        {list && <ReviewSummary list={list} />}
        {list && list.length > 0 ? <ReviewCards list={list} /> : list && <p className="rv-none">No reviews here yet. Yours could be the first!</p>}
      </section>
    </>
  );
}
