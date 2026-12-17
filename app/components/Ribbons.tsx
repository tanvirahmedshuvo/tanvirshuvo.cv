'use client';
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { stats } from '../data';

export default function Ribbons() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['0%', '-30%']);
  const words = [...stats, ...stats, ...stats];
  return (
    <div ref={ref} className="ticker" aria-label={stats.join(', ')}>
      <motion.div className="ticker-track" style={{ x }} aria-hidden="true">
        {words.map((w, i) => <span key={i}>{w}<i>✦</i></span>)}
      </motion.div>
    </div>
  );
}
