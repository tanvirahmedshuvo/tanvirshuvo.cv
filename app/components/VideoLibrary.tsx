'use client';
import { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import Label from './Label';
import { Card, Player } from './Work';
import { links, reels, works, type WorkItem } from '../data';

type Filter = 'all' | 'wide' | 'reels';
const filters: [Filter, string, number][] = [
  ['all', 'All videos', works.length + reels.length],
  ['wide', 'Promos & ads · 16:9', works.length],
  ['reels', 'Reels · 9:16', reels.length],
];

export default function VideoLibrary() {
  const [f, setF] = useState<Filter>('all');
  const [open, setOpen] = useState<{ item: WorkItem; vertical: boolean } | null>(null);
  return (
    <section className="lib sec" id="videos">
      <a className="lib-back btn-text" href="/#work"><span>←</span> Back to home</a>
      <div className="lib-head">
        <Label>Video library</Label>
        <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
          All my work, <span className="outline">in one place</span>
        </motion.h1>
        <p className="muted">Product launches, software ads, explainers, event intros and short-form reels. Hover a card to preview, click to watch with sound.</p>
      </div>

      <LayoutGroup>
        <div className="lib-filters" role="tablist" aria-label="Filter videos">
          {filters.map(([k, t, n]) => (
            <button key={k} role="tab" aria-selected={f === k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>
              {f === k && <motion.span layoutId="lib-pill" className="lib-pill" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
              <span className="lib-t">{t}</span><span className="lib-n">{n}</span>
            </button>
          ))}
        </div>
      </LayoutGroup>

      {f !== 'reels' && (
        <div className="lib-group">
          <h2 className="lib-h">Promos, ads &amp; explainers</h2>
          <ul className="lib-grid">
            {works.map((w, i) => <Card key={w.slug} item={w} i={i} onOpen={item => setOpen({ item, vertical: false })} />)}
          </ul>
        </div>
      )}
      {f !== 'wide' && (
        <div className="lib-group">
          <h2 className="lib-h">Short-form reels</h2>
          <ul className="lib-grid reels-grid">
            {reels.map((r, i) => <Card key={r.slug} item={r} i={i} reel onOpen={item => setOpen({ item, vertical: true })} />)}
          </ul>
        </div>
      )}

      <a className="more-card lib-more" href={links.drive} target="_blank" rel="noopener" data-cursor="Open">
        <span className="more-k">Even more on Google Drive</span>
        <span className="more-t">Full-quality files and older projects</span>
        <span className="arr big">↗</span>
      </a>

      <AnimatePresence>{open && <Player key={open.item.slug} item={open.item} vertical={open.vertical} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  );
}
