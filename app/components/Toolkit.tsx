'use client';
import { motion, useReducedMotion } from 'motion/react';
import Reveal from './Reveal';
import Label from './Label';
import { tools } from '../data';

export default function Toolkit() {
  const reduce = useReducedMotion();
  return (
    <section className="toolkit sec" id="toolkit">
      <div className="head-row">
        <Reveal><Label>Tools &amp; software</Label></Reveal>
        <Reveal as="h2" delay={0.05}>My creative toolkit</Reveal>
      </div>
      <ul className="tools">
        {tools.map((t, i) => (
          <motion.li key={t.ab} className="tool"
            initial={reduce ? false : { opacity: 0, y: 40, rotate: i % 2 ? 5 : -5 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true }}
            whileHover={reduce ? undefined : { y: -8 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: i * 0.03 }}>
            <span className="tool-ic" style={{ background: t.bg, color: t.c }}>{t.ab}</span>
            <span><b>{t.name}</b><small>{t.use}</small></span>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
