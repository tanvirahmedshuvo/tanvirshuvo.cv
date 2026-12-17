'use client';
import { useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import Reveal from './Reveal';
import Label from './Label';
import { Card, Player } from './Work';
import { reels, type WorkItem } from '../data';

export default function Reels() {
  const [open, setOpen] = useState<WorkItem | null>(null);
  const row = useRef<HTMLUListElement>(null);
  const nudge = (dir: number) => row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <section className="reels sec" id="reels">
      <div className="head-row">
        <Reveal><Label>Short-form</Label></Reveal>
        <Reveal as="h2" delay={0.05}>Reels built to stop the scroll</Reveal>
      </div>
      <div className="reels-nav">
        <span className="muted">Vertical 9:16 edits for Reels, TikTok and Shorts. Hover to preview, click to watch with sound.</span>
        <span className="reels-btns">
          <button onClick={() => nudge(-1)} aria-label="Scroll reels left">←</button>
          <button onClick={() => nudge(1)} aria-label="Scroll reels right">→</button>
        </span>
      </div>
      <ul className="reel-row" ref={row}>
        {reels.map((r, i) => <Card key={r.slug} item={r} i={i} onOpen={setOpen} reel />)}
      </ul>
      <div className="reels-all"><a className="btn-pill" href="/videos/" data-cursor="Watch">See all videos<span className="arr">→</span></a></div>
      <AnimatePresence>{open && <Player key={open.slug} item={open} vertical onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  );
}
