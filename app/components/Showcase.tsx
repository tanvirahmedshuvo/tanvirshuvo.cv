'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { WorkItem } from '../data';

type V = { item: WorkItem; vertical: boolean };

/** A strip of 35mm film running across the page, with every video as a frame. */
export function FilmStrip({ all }: { all: V[] }) {
  const half = Math.ceil(all.length / 2);
  const rows = [all.slice(0, half), all.slice(half)];
  return (
    <div className="film" aria-hidden="true">
      {rows.map((row, r) => (
        <div key={r} className={`film-row${r ? ' rev' : ''}`}>
          <div className="film-track">
            {[...row, ...row].map(({ item }, i) => (
              <span key={item.slug + i} className="film-frame"><img src={item.poster} alt="" loading="lazy" /></span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** "Now showing": cycles through a few picks with a muted preview; click to watch with sound. */
export function NowShowing({ picks, onWatch, paused }: { picks: V[]; onWatch: (v: V) => void; paused: boolean }) {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const [motionOk, setMotionOk] = useState(false);
  const vid = useRef<HTMLVideoElement>(null);
  const SECS = 8;
  const cur = picks[i];

  useEffect(() => {
    const ok = matchMedia('(min-width: 900px) and (hover: hover) and (prefers-reduced-motion: no-preference)').matches
      && !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    setMotionOk(ok);
  }, []);
  useEffect(() => {
    if (paused || hold || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setI(n => (n + 1) % picks.length), SECS * 1000);
    return () => clearTimeout(t);
  }, [i, paused, hold, picks.length]);
  // The muted preview plays only while the pointer is over the spotlight, so a page left open downloads no video.
  useEffect(() => {
    const v = vid.current; if (!v || !motionOk) return;
    if (paused || !hold) { v.pause(); return; }
    if (!v.src) v.src = cur.item.src;
    v.currentTime = cur.item.preview ?? 0;
    v.play().catch(() => {});
  }, [i, motionOk, paused, hold, cur.item.preview, cur.item.src]);

  return (
    <section className="ns" aria-label="Now showing" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
      <button className={`ns-media${cur.vertical ? ' tall' : ''}`} onClick={() => onWatch(cur)} data-cursor="Play" aria-label={`Play ${cur.item.title}, ${cur.item.length}`}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={cur.item.slug} className="ns-layer" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
            <img className="ns-bg" src={cur.item.poster} alt="" />
            <img className="ns-img" src={cur.item.poster} alt="" />
          </motion.span>
        </AnimatePresence>
        {motionOk && <video ref={vid} key={cur.item.slug} className={`ns-vid${hold ? ' on' : ''}`} muted playsInline loop preload="none" aria-hidden="true" />}
        <span className="ns-rec mono" aria-hidden="true"><i /> Now showing</span>
        <span className="card-play" aria-hidden="true"><span className="tri" /></span>
      </button>
      <div className="ns-txt">
        <span className="ns-k mono">{String(i + 1).padStart(2, '0')} <em>/ {String(picks.length).padStart(2, '0')}</em></span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={cur.item.slug} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
            <h2 className="ns-t">{cur.item.title}</h2>
            <span className="ns-c">{cur.item.client}</span>
            <p className="ns-p">{cur.item.blurb}</p>
            <div className="tags">{cur.item.tags.map(t => <span key={t}>{t}</span>)}<span>{cur.item.length}</span></div>
          </motion.div>
        </AnimatePresence>
        <div className="ns-btns">
          <button className="btn-pill" onClick={() => onWatch(cur)}>Watch with sound<span className="arr">▶</span></button>
          <a className="btn-text" href={`/videos/${cur.item.slug}/`}>Video page <span aria-hidden="true">→</span></a>
        </div>
        <div className="ns-steps" role="tablist" aria-label="Choose a video">
          {picks.map((p, n) => (
            <button key={p.item.slug} role="tab" aria-selected={n === i} aria-label={p.item.title} onClick={() => setI(n)} className={n === i ? 'on' : ''}>
              <span key={`${i}-${hold}-${paused}`} className={`ns-fill${n === i && !paused && !hold ? ' run' : ''}${n < i ? ' done' : ''}`} style={{ animationDuration: `${SECS}s` }} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
