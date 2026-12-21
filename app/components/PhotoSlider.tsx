'use client';
import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

const photos = [
  { src: '/photos/about-1-596a80db.webp', alt: 'Md Tanvir Ahmed Shuvo in a black suit and tie, hands clasped on a wooden desk, smiling at the camera' },
  { src: '/photos/about-2-7cec4222.webp', alt: 'Md Tanvir Ahmed Shuvo, motion designer and video editor, in a navy suit and white shirt' },
  { src: '/photos/about-3-c7679fcd.webp', alt: 'Md Tanvir Ahmed Shuvo in a navy checked blazer and black shirt, smiling' },
  { src: '/photos/about-4-bb143d18.webp', alt: 'Md Tanvir Ahmed Shuvo in a navy suit, hands in pockets, looking to the side' },
];
const DELAY = 4500;

/** Photo slider: autoplays, pauses on hover or focus, swipe or arrows to move. */
export default function PhotoSlider() {
  const reduce = useReducedMotion();
  const [[i, dir], set] = useState<[number, number]>([0, 1]);
  const [paused, setPaused] = useState(false);
  const go = useCallback((d: number) => set(([c]) => [(c + d + photos.length) % photos.length, d]), []);
  const to = (n: number) => set(([c]) => [n, n > c ? 1 : -1]);

  useEffect(() => {
    if (paused || reduce) return;
    const t = setTimeout(() => go(1), DELAY);
    return () => clearTimeout(t);
  }, [i, paused, reduce, go]);

  return (
    <div className="pslider vf" role="region" aria-roledescription="carousel" aria-label="Photos of Md Tanvir Ahmed Shuvo"
      onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onKeyDown={e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}>
      <div className="vf-frame">
        {/* preload the others so slides change instantly */}
        {photos.map(p => <link key={p.src} rel="preload" as="image" href={p.src} />)}
        <AnimatePresence initial={false}>
          <motion.img key={i} src={photos[i].src} alt={photos[i].alt} width={960} height={1200} draggable={false}
            initial={{ opacity: 0, scale: reduce ? 1 : 1.07 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 0.9, ease: 'easeInOut' }, scale: { duration: 4.6, ease: [0.16, 1, 0.3, 1] } }}
            drag="x" dragDirectionLock dragConstraints={{ left: 0, right: 0 }} dragElastic={0.15}
            onDragEnd={(_, info) => { if (info.offset.x < -60) go(1); else if (info.offset.x > 60) go(-1); }} />
        </AnimatePresence>
        <span className="vf-corners" aria-hidden="true"><i /><i /><i /><i /></span>
        <span className="vf-rec mono" aria-live="polite"><i aria-hidden="true" />REC <b>{String(i + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}</b></span>
        <div className="vf-bar">
          <div className="vf-thumbs" role="tablist" aria-label="Choose photo">
            {photos.map((p, n) => (
              <button key={p.src} role="tab" aria-selected={n === i} aria-label={`Photo ${n + 1}`} onClick={() => to(n)} className={n === i ? 'on' : ''}>
                <img src={p.src} alt="" width={36} height={45} loading="lazy" />
                {n === i && !reduce && <span key={`${i}-${paused}`} className={`vf-fill${paused ? ' hold' : ''}`} style={{ animationDuration: `${DELAY}ms` }} />}
              </button>
            ))}
          </div>
          <div className="vf-arrows">
            <button onClick={() => go(-1)} aria-label="Previous photo">←</button>
            <button onClick={() => go(1)} aria-label="Next photo">→</button>
          </div>
        </div>
      </div>
    </div>
  );
}
