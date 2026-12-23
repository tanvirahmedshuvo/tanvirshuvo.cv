'use client';
import Reveal from './Reveal';
import Label from './Label';
import { CountUp } from './About';
import { links, upwork, upworkReviews } from '../data';

const DOES = ['Video ads', 'Short-form reels', 'Product promos', 'Motion graphics', 'YouTube & long videos', 'Social media videos'];

export default function Freelance() {
  const list = upworkReviews;
  const avg = list.reduce((a, r) => a + r.rating, 0) / list.length;
  const quote = list[0];
  const jobs = parseInt(upwork.jobs, 10);
  return (
    <section className="freelance sec" id="freelance">
      <div className="flx">
        <div className="flx-glow" aria-hidden="true" />
        <svg className="flx-badge" viewBox="0 0 200 200" aria-hidden="true">
          <defs><path id="flx-ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
          <text><textPath href="#flx-ring" textLength="482" lengthAdjust="spacing">100% JOB SUCCESS · UPWORK · SINCE 2022 ·</textPath></text>
          <circle cx="100" cy="100" r="46" />
          <path className="flx-star" d="M100 78l6.5 13.2 14.5 2.1-10.5 10.2 2.5 14.5-13-6.8-13 6.8 2.5-14.5-10.5-10.2 14.5-2.1z" />
        </svg>

        <div className="flx-copy">
          <Reveal><Label>Freelance</Label></Reveal>
          <Reveal as="h2" delay={0.05}>Freelancing on Upwork since 2022</Reveal>
          <Reveal as="p" delay={0.08} className="flx-title">{upwork.title.split(' | ').map((t, i) => <span key={t}>{i > 0 && <br />}{t}</span>)}</Reveal>
          <Reveal as="p" delay={0.1} className="flx-text">
            Alongside my full-time roles, I work with clients around the world on motion graphics and video editing projects through Upwork.
          </Reveal>
          <Reveal className="flx-does" delay={0.12}>
            {DOES.map((d) => <span key={d}>{d}</span>)}
          </Reveal>
          <Reveal className="flx-btns" delay={0.15}>
            <a className="btn-pill white" href={links.upwork} target="_blank" rel="noopener" data-cursor="Hire">View my Upwork profile<span className="arr">↗</span></a>
            <a className="btn-text" href="#reviews">Read client reviews<span>↘</span></a>
          </Reveal>
        </div>

        <div className="flx-side">
          <div className="flx-nums">
            <Reveal className="flx-num"><CountUp to={100} suf="%" /><span>Job Success score</span></Reveal>
            <Reveal className="flx-num" delay={0.06}><CountUp to={jobs} suf="+" /><span>Projects delivered on Upwork</span></Reveal>
            <Reveal className="flx-num" delay={0.12}><CountUp to={avg} suf="★" dec={1} /><span>Average rating from {list.length} client reviews</span></Reveal>
          </div>
          <Reveal className="flx-quote" delay={0.16}>
            <p>“{quote.text}”</p>
            <small>{quote.kind} · Upwork client</small>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
