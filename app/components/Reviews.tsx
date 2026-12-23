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

const spot = (e: React.PointerEvent<HTMLElement>) => {
  const el = e.currentTarget, rect = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  el.style.setProperty('--my', `${e.clientY - rect.top}px`);
};

function CardBody({ r }: { r: Review }) {
  return (
    <div className="rv-in" onPointerMove={spot}>
      <span className="rv-qm" aria-hidden="true">“</span>
      <div className="rv-top"><Stars n={r.rating} />{r.source === 'upwork' ? <a className="rv-kind rv-src mono" href={links.upwork} target="_blank" rel="noopener">Upwork ↗</a> : r.kind && <span className="rv-kind mono">{r.kind}</span>}</div>
      <blockquote>{r.text}</blockquote>
      <div className="rv-who">
        <span className="rv-av" aria-hidden="true">{r.name.trim().charAt(0).toUpperCase()}</span>
        <span className="rv-id"><b>{r.name}</b><small>{r.role}{r.role && month(r.date) && ' · '}<time dateTime={r.date}>{month(r.date)}</time></small></span>
      </div>
    </div>
  );
}

/** Homepage: one row of review cards gliding slowly and endlessly. It slows down under the mouse and stops while someone touches or tabs into it, and can be swiped or stepped with the arrows. */
export function ReviewSlider({ list }: { list: Review[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const pos = useRef(0);          // exact scroll position (scrollLeft rounds to whole pixels)
  const hold = useRef(false);     // touched or focused
  const slow = useRef(false);     // mouse over it: glide slower instead of stopping
  const until = useRef(0);        // pause after an arrow, dot or swipe
  const n = list.length;

  const metrics = () => {
    const t = track.current; if (!t || t.children.length < n + 1) return null;
    const c = t.children as HTMLCollectionOf<HTMLElement>;
    return { t, step: c[1].offsetLeft - c[0].offsetLeft, half: c[n].offsetLeft - c[0].offsetLeft };
  };
  const mark = (x: number) => { const m = metrics(); if (m) setAt(Math.round(x / m.step) % n); };

  const go = useCallback((dir: number | null, to?: number) => {
    const m = metrics(); if (!m) return;
    let x = m.t.scrollLeft;
    if (dir === -1 && x < m.step * 0.5) { x += m.half; m.t.scrollLeft = x; }   // wrap before going back
    const idx = Math.round(x / m.step);
    const target = to != null ? to * m.step : (idx + (dir ?? 0)) * m.step;
    until.current = performance.now() + 2500;
    m.t.scrollTo({ left: target, behavior: 'smooth' });
    pos.current = target;
    mark(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0, last = performance.now(), k = 1;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 50); last = now;
      const m = metrics();
      if (m && !hold.current && now > until.current && !document.hidden) {
        if (Math.abs(m.t.scrollLeft - pos.current) > 2) pos.current = m.t.scrollLeft;   // user moved it
        k += ((slow.current ? 0.25 : 1) - k) * Math.min(1, dt / 250);                   // ease the speed change
        const speed = (innerWidth < 700 ? 22 : 30) * k;                                  // pixels per second
        pos.current += speed * dt / 1000;
        if (pos.current >= m.half) pos.current -= m.half;
        m.t.scrollLeft = pos.current;
      }
      raf = requestAnimationFrame(tick);
    };
    // The loop only runs while the cards are on screen.
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(tick); } });
    if (track.current) io.observe(track.current);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);

  const onScroll = () => {
    const m = metrics(); if (!m) return;
    if (m.t.scrollLeft >= m.half) { m.t.scrollLeft -= m.half; pos.current = m.t.scrollLeft; }   // swiped past the end
    const i = Math.round(m.t.scrollLeft / m.step) % n;
    if (i !== at) setAt(i);
  };

  return (
    <Reveal className="rv-slider">
      <div className="rv-viewport"
        onMouseEnter={() => { slow.current = true; }} onMouseLeave={() => { slow.current = false; }}
        onFocus={(e) => { if ((e.target as HTMLElement).matches(':focus-visible')) hold.current = true; }} onBlur={() => { hold.current = false; }}
        onTouchStart={() => { hold.current = true; }} onTouchEnd={() => { hold.current = false; until.current = performance.now() + 3000; }}>
        <ul ref={track} className="rv-track" onScroll={onScroll} aria-label="Client reviews" tabIndex={0}>
          {[...list, ...list].map((r, i) => i < n
            ? <li key={r.id} className="rv-card" aria-roledescription="slide" aria-label={`${i + 1} of ${n}`}><CardBody r={r} /></li>
            : <li key={r.id + '-loop'} className="rv-card" aria-hidden="true" inert><CardBody r={r} /></li>)}
        </ul>
      </div>
      <div className="rv-ctrl">
        <div className="ps-dots rv-dots" role="group" aria-label="Choose a review">
          {list.map((r, i) => <button key={r.id} type="button" className={i === at ? 'on' : ''} aria-label={`Show review ${i + 1}`} aria-current={i === at} onClick={() => go(null, i)} />)}
        </div>
        <div className="rv-arrows">
          <button type="button" aria-label="Previous review" onClick={() => go(-1)}>←</button>
          <button type="button" aria-label="Next review" onClick={() => go(1)}>→</button>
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
          <p>Have we worked together? Your review helps the next client decide, and it takes about a minute.</p>
        </Reveal>
      )}
      <Reveal className="rv-actions" delay={0.05}>
        <a className="btn-pill white" href="/reviews/#write" data-cursor="Thanks!">Write a review<span className="arr">↗</span></a>
        {list && list.length > 0 && <a className="btn-text" href="/reviews/#all">See all {list.length} reviews<span>↘</span></a>}
      </Reveal>
    </section>
  );
}
