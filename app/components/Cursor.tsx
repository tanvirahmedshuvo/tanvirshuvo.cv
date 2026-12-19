'use client';
import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

export const SPOT = '.fact, .step, .about-card, .all-btn, .more-card, .cf, .news, .tk .tool';

/** A ring that trails the pointer and shows a label over [data-cursor] elements. */
export default function Cursor() {
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 400, damping: 35 }), sy = useSpring(y, { stiffness: 400, damping: 35 });
  const [label, setLabel] = useState('');
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches) return;
    setOn(true);
    const move = (e: PointerEvent) => {
      x.set(e.clientX); y.set(e.clientY);
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor], a, button');
      setLabel(el ? el.dataset.cursor ?? '•' : '');
      // red spotlight that follows the pointer inside cards
      const card = (e.target as HTMLElement).closest<HTMLElement>(SPOT);
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      }
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [x, y]);
  if (!on) return null;
  const big = label && label !== '•';
  return (
    <motion.div className={`cursor${label ? ' hover' : ''}${big ? ' big' : ''}`} style={{ x: sx, y: sy }} aria-hidden="true">
      {big && <span>{label}</span>}
    </motion.div>
  );
}
