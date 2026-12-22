'use client';
import { useEffect, useRef, useState } from 'react';
import Reveal from './Reveal';
import Label from './Label';
import PhotoSlider from './PhotoSlider';

const PROFILE: [string, string][] = [
  ['Based in', 'Dhaka, Bangladesh · GMT+6'],
  ['Now', 'Motion Designer at SkyCommerce'],
  ['Freelance', 'Upwork since 2022'],
  ['Studied', 'BSc CSE, Daffodil International University'],
  ['Tools', 'After Effects · Premiere Pro · Photoshop · Illustrator'],
];

const FACTS: { n: number; pre?: string; suf: string; label: string }[] = [
  { n: 100, suf: '%', label: 'Job Success on Upwork' },
  { n: 32, suf: '+', label: 'Projects for international clients' },
  { n: 4, suf: '+', label: 'Years freelancing on Upwork' },
  { n: 3, suf: '', label: 'Studio & brand roles' },
];

const spot = (e: React.PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
};

/* number counts up once when it scrolls into view; scores (% and stars) never count, so nobody catches a wrong low score */
export function CountUp({ to, suf, dec = 0 }: { to: number; suf: string; dec?: number }) {
  const ref = useRef<HTMLElement>(null);
  const [v, setV] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || suf === '%' || suf === '★' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setV(0);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now(), dur = 800;
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / dur);
        const f = 10 ** dec; setV(Math.round(to * (1 - Math.pow(1 - k, 3)) * f) / f);
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.25 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to, suf]);
  return <strong ref={ref}><span className="sr-only">{`${to}${suf}`}</span><span aria-hidden="true">{v.toFixed(dec)}{suf === '★' ? <em className="cu-star">★</em> : suf}</span></strong>;
}

export default function About() {
  return (
    <section className="about sec" id="about">
      <div className="about-grid">
        <div className="about-side">
          <Reveal><Label>About me</Label></Reveal>
          <Reveal delay={0.08}><PhotoSlider /></Reveal>
        </div>
        <div>
          <Reveal as="h2" className="about-big">
            Making ideas move and stories stand out.
          </Reveal>
          <div className="about-body">
            <div className="about-copy">
              <Reveal as="p" className="about-lead" delay={0.05}>
                Hey, I’m <strong>Tanvir Ahmed Shuvo</strong>, a Motion Designer, Video Editor and Graphic Designer based in Dhaka, Bangladesh.
              </Reveal>
              <Reveal as="p" delay={0.08}>
                I turn ideas, products and brands into motion graphics, edited videos, graphic design, animated user interfaces, product promos and social media content. Every piece needs a clear purpose and a story behind it.
              </Reveal>
              <Reveal as="p" delay={0.1}>
                I studied <strong>Computer Science &amp; Engineering</strong>, so I come to creative work with an engineer’s habit of breaking problems down.
              </Reveal>
              <Reveal as="p" delay={0.12}>
                I work full-time at <strong>SkyCommerce</strong> and have freelanced on <strong>Upwork since 2022</strong>. I keep trying new visual styles and helping brands explain their ideas clearly.
              </Reveal>
            </div>
            <Reveal className="about-card" delay={0.12}>
              <p className="ac-status"><i aria-hidden="true" />Open to freelance projects</p>
              <dl>
                {PROFILE.map(([k, v]) => (
                  <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            </Reveal>
          </div>
          <Reveal as="p" className="about-quote" delay={0.14}>
            I want every video to catch attention, get the idea across and stay in people’s heads.
          </Reveal>
          <Reveal className="hero-btns" delay={0.15}>
            <a className="btn-pill" href="#contact">Start a project<span className="arr">↗</span></a>
            <a className="btn-text" href="#work">View my work<span>↘</span></a>
          </Reveal>
        </div>
      </div>
      <div className="facts">
        {FACTS.map((f, i) => (
          <Reveal key={f.label} className="fact" delay={i * 0.06}><CountUp to={f.n} suf={f.suf} /><span>{f.label}</span></Reveal>
        ))}
      </div>
      <div className="edu">
        <Reveal className="edu-head"><Label>Education</Label></Reveal>
        <Reveal className="edu-card" delay={0.06}>
          <div className="edu-in" onPointerMove={spot}>
            <div className="edu-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M22 9 12 4 2 9l10 5 10-5Z" /><path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" /><path d="M22 9v6" /></svg>
              <span className="edu-deg">BSc</span>
              <span className="edu-deg-k mono">Bachelor of Science</span>
            </div>
            <div className="edu-main">
              <h3>Computer Science &amp; Engineering</h3>
              <p className="edu-school">Daffodil International University · Dhaka</p>
              <p className="edu-text">
                I completed my BSc in Computer Science &amp; Engineering at Daffodil International University, where I developed a foundation in programming, technology, logical thinking, and problem-solving.
              </p>
              <div className="edu-proj">
                <span className="edu-proj-k mono">Final-year project</span>
                <p>A neural network (CNN) that detects diseases on corn leaves from photos.</p>
                <div className="tags">{['Python', 'TensorFlow', 'Keras', 'CNN'].map((t) => <span key={t}>{t}</span>)}</div>
              </div>
              <div className="edu-why">
                <span className="edu-proj-k mono">Why motion design</span>
                <p>Although my academic background is in technology, my passion for creativity led me toward motion design, video editing, and visual storytelling. I chose this career because it allows me to combine technical knowledge with artistic expression, turning ideas into engaging visual experiences.</p>
                <p>My background in CSE continues to shape how I approach creative challenges, think through problems, and bring concepts to life.</p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
