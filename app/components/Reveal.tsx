'use client';
import { motion, useReducedMotion } from 'motion/react';

export default function Reveal({ children, delay = 0, y = 40, className, as = 'div' }:
  { children: React.ReactNode; delay?: number; y?: number; className?: string; as?: 'div' | 'li' | 'p' | 'h1' | 'h2' }) {
  const reduce = useReducedMotion();
  const M = motion[as];
  return (
    <M className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -2% 0px' }}
      transition={{ duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </M>
  );
}

/** Splits a line into words that slide up from a mask. The wrapper watches the viewport, since the hidden words are clipped. */
export function MaskLine({ text, delay = 0, className }: { text: string; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.span className={`mask ${className ?? ''}`} aria-label={text}
      initial={reduce ? false : 'hidden'} whileInView="show" viewport={{ once: true, margin: '0px 0px -5% 0px' }}>
      {text.split(' ').map((w, i) => (
        <span className="mask-w" key={i} aria-hidden="true">
          <motion.span
            variants={{ hidden: { y: '110%' }, show: { y: '0%' } }}
            transition={{ duration: 0.9, delay: delay + i * 0.07, ease: [0.16, 1, 0.3, 1] }}>
            {w}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}
