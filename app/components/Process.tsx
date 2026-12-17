'use client';
import { motion, useReducedMotion } from 'motion/react';
import Reveal from './Reveal';
import Label from './Label';
import { process } from '../data';

const icons: Record<string, React.ReactNode> = {
  search: <><circle cx="11" cy="11" r="6" /><path d="M16 16l4 4" /></>,
  board: <><rect x="3" y="4" width="18" height="14" rx="2" /><path d="M3 10h18M10 10v8" /></>,
  play: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M10 9v6l5-3z" fill="currentColor" /></>,
  box: <><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M4 7.5l8 4.5 8-4.5M12 12v9" /></>,
};

export default function Process() {
  const reduce = useReducedMotion();
  return (
    <section className="process sec" id="process">
      <div className="head-row">
        <Reveal><Label>Process</Label></Reveal>
        <Reveal as="h2" delay={0.05}>From brief to final export</Reveal>
      </div>
      <ol className="steps">
        {process.map((p, i) => (
          <motion.li key={p.n} className="step"
            initial={reduce ? false : { opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-10%' }}
            transition={{ duration: 0.8, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}>
            <div className="step-top">
              <h3>{p.t}</h3>
              <span className="step-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{icons[p.icon]}</svg></span>
            </div>
            <ul>{p.pts.map(x => <li key={x}>{x}</li>)}</ul>
            <span className="step-n" aria-hidden="true">{p.n}</span>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
