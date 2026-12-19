'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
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

function CardBody({ r }: { r: Review }) {
  return (
    <>
      <div className="rv-top"><Stars n={r.rating} />{r.source === 'upwork' ? <a className="rv-kind rv-src mono" href={links.upwork} target="_blank" rel="noopener">Upwork ↗</a> : r.kind && <span className="rv-kind mono">{r.kind}</span>}</div>
      <blockquote>{r.text}</blockquote>
      <div className="rv-who">
        <span className="rv-av" aria-hidden="true">{r.name.trim().charAt(0).toUpperCase()}</span>
        <span><b>{r.name}</b>{r.role && <small>{r.role}</small>}</span>
        <time className="mono" dateTime={r.date}>{month(r.date)}</time>
      </div>
    </>
  );
}

/** Homepage: one swipeable row of review cards. Slides on its own every few seconds, and stops while someone hovers, touches or tabs into it. */
export function ReviewSlider({ list }: { list: Review[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const [edge, setEdge] = useState({ start: true, end: false });
  const hold = useRef(false);

  const cards = () => Array.from(track.current?.children ?? []) as HTMLElement[];
  const go = useCallback((i: number) => {
    const t = track.current, c = cards();
    if (!t || !c.length) return;
    const n = (i + c.length) % c.length;
    t.scrollTo({ left: c[n].offsetLeft - c[0].offsetLeft, behavior: 'smooth' });
  }, []);

  // Which card sits at the left edge, and whether the row can scroll further
  const onScroll = () => {
    const t = track.current, c = cards();
    if (!t || !c.length) return;
    const x = t.scrollLeft, base = c[0].offsetLeft;
    let best = 0;
    c.forEach((el, i) => { if (Math.abs(el.offsetLeft - base - x) < Math.abs(c[best].offsetLeft - base - x)) best = i; });
    const end = x + t.clientWidth >= t.scrollWidth - 4;
    setAt(end ? c.length - 1 : best);
    setEdge({ start: x < 4, end });
  };

  useEffect(() => {
    onScroll();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      const t = track.current;
      if (!t || hold.current || document.hidden) return;
      const r = t.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      if (t.scrollLeft + t.clientWidth >= t.scrollWidth - 4) t.scrollTo({ left: 0, behavior: 'smooth' });
      else go(at + 1);
    }, 4500);
    return () => window.clearInterval(id);
  }, [at, go]);

  const pause = () => { hold.current = true; };
  const resume = () => { hold.current = false; };

  return (
    <Reveal className="rv-slider">
      <div className={`rv-viewport${edge.start ? ' at-start' : ''}${edge.end ? ' at-end' : ''}`}
        onMouseEnter={pause} onMouseLeave={resume} onFocus={pause} onBlur={resume}
        onTouchStart={pause} onTouchEnd={() => window.setTimeout(resume, 6000)}>
        <ul ref={track} className="rv-track" onScroll={onScroll} aria-label="Client reviews" tabIndex={0}>
          {list.map((r, i) => (
            <li key={r.id} className="rv-card" aria-roledescription="slide" aria-label={`${i + 1} of ${list.length}`}><CardBody r={r} /></li>
          ))}
        </ul>
      </div>
      <div className="rv-ctrl">
        <div className="ps-dots rv-dots" role="group" aria-label="Choose a review">
          {list.map((r, i) => <button key={r.id} type="button" className={i === at ? 'on' : ''} aria-label={`Show review ${i + 1}`} aria-current={i === at} onClick={() => go(i)} />)}
        </div>
        <div className="rv-arrows">
          <button type="button" aria-label="Previous review" disabled={edge.start} onClick={() => go(at - 1)}>←</button>
          <button type="button" aria-label="Next review" onClick={() => (edge.end ? go(0) : go(at + 1))}>→</button>
        </div>
      </div>
    </Reveal>
  );
}

export function ReviewCards({ list, limit }: { list: Review[]; limit?: number }) {
  return (
    <ul className="rv-grid">
      {list.slice(0, limit ?? list.length).map((r, i) => (
        <Reveal as="li" key={r.id} delay={Math.min(i, 5) * 0.05} className="rv-card"><CardBody r={r} /></Reveal>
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
      {list && list.length > 0 && <ReviewSlider list={list} />}
      {list && list.length === 0 && (
        <Reveal className="rv-empty">
          <Stars n={5} big />
          <p>Worked with me on a video? Your words help the next client decide. It takes a minute.</p>
        </Reveal>
      )}
      <Reveal className="rv-actions" delay={0.05}>
        <a className="btn-pill white" href="/reviews/#write" data-cursor="Thanks!">Write a review<span className="arr">↗</span></a>
        {list && list.length > 0 && <a className="btn-text" href="/reviews/#all">See all {list.length} reviews<span>↘</span></a>}
      </Reveal>
    </section>
  );
}
