'use client';
import { useEffect, useState } from 'react';
import Reveal from './Reveal';
import Label from './Label';
import { links, upworkReviews, type Review } from '../data';

export type { Review };

/** Upwork highlights first, then client reviews from this site (Tanvir approves each one from his email first). */
export function useReviews() {
  const [list, setList] = useState<Review[] | null>(null);
  useEffect(() => {
    let live = true;
    fetch('/api/reviews').then(r => r.json()).then(d => live && setList([...upworkReviews, ...(Array.isArray(d.reviews) ? d.reviews : [])]))
      .catch(() => live && setList([...upworkReviews]));
    return () => { live = false; };
  }, []);
  return list;
}

const month = (d: string) => { const t = new Date(d + 'T00:00:00'); return isNaN(+t) ? '' : t.toLocaleDateString('en', { month: 'short', year: 'numeric' }); };

export function Stars({ n, big }: { n: number; big?: boolean }) {
  return <span className={`stars${big ? ' big' : ''}`} role="img" aria-label={`${n} out of 5 stars`}>{[1, 2, 3, 4, 5].map(i => <i key={i} className={i <= n ? 'on' : ''}>★</i>)}</span>;
}

export function ReviewCards({ list, limit }: { list: Review[]; limit?: number }) {
  return (
    <ul className="rv-grid">
      {list.slice(0, limit ?? list.length).map((r, i) => (
        <Reveal as="li" key={r.id} delay={Math.min(i, 5) * 0.05} className="rv-card">
          <div className="rv-top"><Stars n={r.rating} />{r.source === 'upwork' ? <a className="rv-kind rv-src mono" href={links.upwork} target="_blank" rel="noopener">Upwork ↗</a> : r.kind && <span className="rv-kind mono">{r.kind}</span>}</div>
          <blockquote>{r.text}</blockquote>
          <div className="rv-who">
            <span className="rv-av" aria-hidden="true">{r.name.trim().charAt(0).toUpperCase()}</span>
            <span><b>{r.name}</b>{r.role && <small>{r.role}</small>}</span>
            <time className="mono" dateTime={r.date}>{month(r.date)}</time>
          </div>
        </Reveal>
      ))}
    </ul>
  );
}

export function ReviewSummary({ list }: { list: Review[] }) {
  const avg = list.length ? list.reduce((a, r) => a + r.rating, 0) / list.length : 0;
  return (
    <div className="rv-sum">
      {list.length > 0 && <span className="rv-avg"><b>{avg.toFixed(1)}</b><Stars n={Math.round(avg)} big /><small>{list.length} review{list.length > 1 ? 's' : ''}</small></span>}
      <a className="rv-upwork" href={links.upwork} target="_blank" rel="noopener"><b>100%</b> Job Success on Upwork<span>↗</span></a>
    </div>
  );
}

/** Homepage section: latest reviews and a link to the review page. */
export default function Reviews() {
  const list = useReviews();
  return (
    <section className="reviews sec" id="reviews">
      <div className="head-row">
        <Reveal><Label>Reviews</Label></Reveal>
        <Reveal as="h2" delay={0.05}>What clients say</Reveal>
      </div>
      {list && <ReviewSummary list={list} />}
      {list && list.length > 0 && <div className="rv-home"><ReviewCards list={list} limit={6} /></div>}
      {list && list.length === 0 && (
        <Reveal className="rv-empty">
          <Stars n={5} big />
          <p>Worked with me on a video? Your words help the next client decide. It takes a minute.</p>
        </Reveal>
      )}
      <Reveal className="rv-actions" delay={0.05}>
        <a className="btn-pill white" href="/reviews/#write" data-cursor="Thanks!">Write a review<span className="arr">↗</span></a>
        {list && list.length > 3 && <a className={`btn-text${list.length > 6 ? '' : ' rv-more-phone'}`} href="/reviews/#all">See all {list.length} reviews<span>↘</span></a>}
      </Reveal>
    </section>
  );
}
