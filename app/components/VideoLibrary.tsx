'use client';
import { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import Label from './Label';
import { Card, Player } from './Work';
import { categories, links, reels, works, type Category, type WorkItem } from '../data';

type Filter = 'all' | Category;
const all = [...works.map(item => ({ item, vertical: false })), ...reels.map(item => ({ item, vertical: true }))];

export default function VideoLibrary() {
  const [f, setF] = useState<Filter>('all');
  const [open, setOpen] = useState<{ item: WorkItem; vertical: boolean } | null>(null);
  const tabs: [Filter, string, number][] = [
    ['all', 'All videos', all.length],
    ...categories.map(c => [c.id, c.name, all.filter(v => v.item.cat === c.id).length] as [Filter, string, number]),
  ];
  const shown = categories.filter(c => f === 'all' || f === c.id);

  return (
    <section className="lib sec" id="videos">
      <a className="lib-back btn-text" href="/#work"><span>←</span> Back to home</a>
      <div className="lib-head">
        <Label>Video library</Label>
        <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
          All my work, <span className="outline">in one place</span>
        </motion.h1>
        <p className="muted">SaaS launches, video ads, event promos and creator-style edits. Hover a card to preview, click to watch with sound.</p>
      </div>

      <LayoutGroup>
        <div className="lib-filters" role="tablist" aria-label="Filter videos by category">
          {tabs.map(([k, t, n]) => (
            <button key={k} role="tab" aria-selected={f === k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>
              {f === k && <motion.span layoutId="lib-pill" className="lib-pill" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
              <span className="lib-t">{t}</span><span className="lib-n">{n}</span>
            </button>
          ))}
        </div>
      </LayoutGroup>

      {shown.map(c => {
        const wide = all.filter(v => v.item.cat === c.id && !v.vertical);
        const tall = all.filter(v => v.item.cat === c.id && v.vertical);
        return (
          <div className="lib-group" key={c.id} id={`cat-${c.id}`}>
            <div className="lib-ghead">
              <h2 className="lib-h">{c.name}</h2>
              <p className="muted">{c.blurb}</p>
            </div>
            {wide.length > 0 && (
              <ul className="lib-grid">
                {wide.map((v, i) => <Card key={v.item.slug} item={v.item} i={i} onOpen={item => setOpen({ item, vertical: false })} />)}
              </ul>
            )}
            {tall.length > 0 && (
              <ul className={`lib-grid reels-grid${wide.length ? ' after' : ''}`}>
                {tall.map((v, i) => <Card key={v.item.slug} item={v.item} i={i} reel onOpen={item => setOpen({ item, vertical: true })} />)}
              </ul>
            )}
          </div>
        );
      })}

      <a className="more-card lib-more" href={links.drive} target="_blank" rel="noopener" data-cursor="Open">
        <span className="more-k">Even more on Google Drive</span>
        <span className="more-t">Full-quality files and older projects</span>
        <span className="arr big">↗</span>
      </a>

      <AnimatePresence>{open && <Player key={open.item.slug} item={open.item} vertical={open.vertical} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  );
}
