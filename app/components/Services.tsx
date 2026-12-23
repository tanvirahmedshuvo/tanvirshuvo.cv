'use client';
import Reveal from './Reveal';
import Label from './Label';
import { prices, services, serviceTags, usd } from '../data';

/** Moves the card's spotlight to the pointer. */
const spot = (e: React.PointerEvent<HTMLElement>) => {
  const el = e.currentTarget, r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
};

export default function Services() {
  return (
    <section className="services sec" id="services">
      <div className="head-row">
        <Reveal><Label>My services</Label></Reveal>
        <Reveal as="h2" delay={0.05}>What I can make for you</Reveal>
      </div>
      <ol className="svc-cards">
        {services.map((s, i) => (
          <Reveal as="li" key={s.n} delay={(i % 4) * 0.06} className="svc-card">
            <a className="svc-in" href={s.page ? `/services/${s.page}/` : '#contact'} onPointerMove={spot}>
              <div className="svc-top"><span className="svc-num mono">{s.n}</span><span className="svc-arr" aria-hidden="true">↗</span></div>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
              <div className="tags">{serviceTags[s.n].map(t => <span key={t}>{t}</span>)}</div>
              <span className="sr-only">{s.page ? 'See details and price' : 'Start a project'}</span>
            </a>
          </Reveal>
        ))}
        <Reveal as="li" delay={0.18} className="svc-card svc-cta">
          <a className="svc-in" href="#contact" onPointerMove={spot}>
            <div className="svc-top"><span className="svc-num mono">09</span><span className="svc-arr" aria-hidden="true">↗</span></div>
            <div className="svc-txt"><h3>Your project</h3>
            <p>Send me your brief. I handle the script, animation, editing and sound, and deliver a finished video for every platform you need.</p></div>
            <span className="btn-pill white">Start a project<span className="arr">↗</span></span>
          </a>
        </Reveal>
      </ol>
      <Reveal className="pc-link">
        <p><b>Want to know the cost?</b> Shorts and Reels {usd(prices.short)} each, YouTube and other editing {usd(prices.minute)} per minute, on your first project.</p>
        <a className="btn-pill" href="/pricing/">Calculate your price<span className="arr" aria-hidden="true">↗</span></a>
      </Reveal>
    </section>
  );
}
