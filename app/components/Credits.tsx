'use client';
import { useRef } from 'react';
import { motion, useScroll, useSpring, useReducedMotion } from 'motion/react';
import Reveal from './Reveal';
import Label from './Label';
import { jobs } from '../data';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "Jul 2026" or "2022" to a month count; "Present" is today. */
const toMonths = (s: string, end: boolean) => {
  const t = s.trim();
  if (/present/i.test(t)) { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); }
  const [a, b] = t.split(' ');
  if (!b) return +a * 12 + (end ? 11 : 0);
  return +b * 12 + MONTHS.indexOf(a);
};
/** How long a role lasted, from its "when" text. */
const duration = (when: string) => {
  const [from, to] = when.split('–');
  if (!to) return '';
  // A start given only as a year ("2022") could be any month, so count from its last month and show "+".
  const yearOnly = !from.trim().includes(' ');
  const m = Math.max(1, toMonths(to, true) - (yearOnly ? toMonths(from, true) : toMonths(from, false)) + 1);
  if (yearOnly) return `${Math.floor(m / 12)}+ yrs`;
  if (m < 12) return `${m} mo${m > 1 ? 's' : ''}`;
  const y = Math.floor(m / 12), r = m % 12;
  return r ? `${y} yr${y > 1 ? 's' : ''} ${r} mo${r > 1 ? 's' : ''}` : `${y} yr${y > 1 ? 's' : ''}`;
};

const spot = (e: React.PointerEvent<HTMLElement>) => {
  const el = e.currentTarget, r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
};

export default function Credits() {
  const list = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 70%', 'end 60%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return (
    <section className="credits sec" id="credits">
      <div className="head-row">
        <Reveal><Label>Experience</Label></Reveal>
        <Reveal as="h2" delay={0.05}>Where I’ve worked</Reveal>
      </div>
      <ol className="tl" ref={list}>
        <span className="tl-rail" aria-hidden="true"><motion.span className="tl-fill" style={{ scaleY: reduce ? 1 : fill }} /></span>
        {jobs.map((j, i) => (
          <Reveal as="li" key={j.company + j.when} delay={0.05} y={30} className={`tl-item${i % 2 ? ' right' : ''}${j.now ? ' is-now' : ''}${j.freelance ? ' fl' : ''}`}>
            <span className="tl-dot" aria-hidden="true" />
            <article className="tl-card" onPointerMove={spot}>
              <div className="tl-meta">
                <span className="tl-when mono">{j.when}</span>
                {duration(j.when) && <span className="tl-dur mono">{duration(j.when)}</span>}
                {j.now && <span className="tl-now"><i />Now</span>}
              </div>
              <h3>{j.company}</h3>
              <p className="tl-role">{j.role}<span className="tl-place">{j.place}</span></p>
              <p className="tl-note">{j.note}</p>
            </article>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
