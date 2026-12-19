'use client';
import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

export const SPOT = '.fact, .step, .about-card, .all-btn, .more-card, .cf, .news, .tk .tool, .flx';

/** A ring that trails the pointer and shows a label over [data-cursor] elements. */
export default function Cursor() {
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 400, damping: 35 }), sy = useSpring(y, { stiffness: 400, damping: 35 });
  const [label, setLabel] = useState('');
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches) return;
    setOn(true);
    let lastMag: HTMLElement | null = null;
    const move = (e: PointerEvent) => {
      x.set(e.clientX); y.set(e.clientY);
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor], a, button');
      setLabel(el ? el.dataset.cursor ?? '•' : '');
      // magnetic pill buttons: drift a few pixels toward the pointer
      const mag = (e.target as HTMLElement).closest<HTMLElement>('.btn-pill, .cta, .rv-arrows button, .reel-btn');
      if (lastMag && lastMag !== mag) lastMag.style.translate = '';
      if (mag) {
        const r = mag.getBoundingClientRect();
        mag.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
      }
      lastMag = mag;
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
  // only 'Watch' (See all videos) and videos get a labelled cursor; every other link gets the glass circle
  const big = label === 'Watch' || label === 'Play';
  const play = label === 'Play';
  const mid = false;
  return (
    <motion.div className={`cursor${label ? ' hover' : ''}${big ? ' big' : ''}${play ? ' play' : ''}${mid ? ' mid' : ''}`} style={{ x: sx, y: sy }} aria-hidden="true">
      {play ? (
        <>
          <svg className="cur-ring" viewBox="0 0 100 100"><defs><path id="cur-p" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
            <text><textPath href="#cur-p" textLength="236" lengthAdjust="spacing">PLAY · WATCH · PLAY · WATCH ·</textPath></text></svg>
          <i className="cur-tri" />
        </>
      ) : big && <span>{label}</span>}
    </motion.div>
  );
}
