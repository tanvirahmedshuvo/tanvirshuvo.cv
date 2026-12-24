'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import Label from './Label';
import { Card, Player } from './Work';
import { FilmStrip, NowShowing } from './Showcase';
import { categories, links, reels, works, type Category, type WorkItem } from '../data';
import { keepWords } from '../text';

type Filter = 'all' | 'wide' | 'tall' | Category;
const all = [...works.map(item => ({ item, vertical: false })), ...reels.map(item => ({ item, vertical: true }))];
const picks = ['proofwp', 'expo-cinematic', 'sky-returns', 'reelwp', 'sky-all-in-one']
  .map(s => all.find(v => v.item.slug === s)!).filter(Boolean);
const secs = all.reduce((t, v) => { const [m, s] = v.item.length.split(':').map(Number); return t + m * 60 + s; }, 0);
/** Brands in the library, as they appear in it. */
const brands = ['SkyCommerce', 'Maximus Education and Migration', 'Praava Health', 'UniPass Global', 'ProofWP', 'ReelsWP', 'DS POS'];
const facts: [string, string][] = [
  [String(all.length), 'videos'],
  [String(brands.length), 'brands'],
  [`${Math.round(secs / 60)} min`, 'of finished edits'],
  ['EN · বাংলা', 'English & Bangla'],
];

export default function VideoLibrary() {
  const [f, setF] = useState<Filter>('all');
  const [open, setOpen] = useState<{ item: WorkItem; vertical: boolean } | null>(null);
  const count = (c: Category) => all.filter(v => v.item.cat === c).length;
  const tabs: [Filter, string, number][] = [
    ['all', 'All videos', all.length],
    ['wide', 'Videos (16:9)', works.length],
    ['tall', 'Reels & social', reels.length],
    ...categories.map(c => [c.id, c.name, count(c.id)] as [Filter, string, number]),
  ];
  // The chosen filter is kept in the address (/videos/?type=ads), so it can be shared and survives the back button.
  useEffect(() => {
    const t = new URLSearchParams(location.search).get('type');
    if (t && (t === 'wide' || t === 'tall' || categories.some(c => c.id === t))) setF(t as Filter);
  }, []);
  const pick = (k: Filter) => {
    setF(k);
    const u = new URL(location.href);
    if (k === 'all') u.searchParams.delete('type'); else u.searchParams.set('type', k);
    history.replaceState(history.state, '', u);
  };
  const list = all.filter(v => f === 'all' || (f === 'wide' ? !v.vertical : f === 'tall' ? v.vertical : v.item.cat === f));
  const wide = list.filter(v => !v.vertical);
  const tall = list.filter(v => v.vertical);
  const cat = categories.find(c => c.id === f);

  return (
    <section className="lib sec" id="videos">
      <a className="lib-back btn-text" href="/#work"><span>←</span> Back to home</a>
      <div className="lib-head">
        <Label>My work</Label>
        <h1 className="h1-in">
          Made to be <span className="outline">watched</span>
        </h1>
        <p className="muted">A selection of SaaS launches, video ads, event promos and creator-style edits. Click any video to watch it with sound.</p>
        <dl className="lib-facts">
          {facts.map(([n, t]) => <div key={t}><dt>{t}</dt><dd>{n}</dd></div>)}
        </dl>
        <div className="lib-brands" role="group" aria-label="Brands" tabIndex={0}>
          <span className="mono">Made for</span>
          {brands.map(b => <span key={b} className="lib-brand">{b}</span>)}
        </div>
      </div>

      <FilmStrip all={all} />
      <NowShowing picks={picks} onWatch={v => setOpen(v)} paused={!!open} />

      <LayoutGroup>
        <div className="lib-filters" role="tablist" aria-label="Filter videos by category">
          {tabs.map(([k, t, n]) => (
            <button key={k} role="tab" aria-selected={f === k} className={f === k ? 'on' : ''} onClick={e => { pick(k); e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }}>
              {f === k && <motion.span layoutId="lib-pill" className="lib-pill" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
              <span className="lib-t">{t}</span><span className="lib-n">{n}</span>
            </button>
          ))}
        </div>
      </LayoutGroup>

      <div className="lib-group" key={f}>
        {cat && (
          <div className="lib-ghead">
            <h2 className="lib-h">{cat.name}</h2>
            <p className="muted">{keepWords(cat.blurb)}</p>
          </div>
        )}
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

      <a className="more-card lib-more" href={links.drive} target="_blank" rel="noopener" data-cursor="Open">
        <span className="more-k">Even more on Google Drive</span>
        <span className="more-t">Full-quality files and earlier projects</span>
        <span className="arr big">↗</span>
      </a>

      <AnimatePresence>{open && (() => {
        const seq = [...wide, ...tall], n = seq.length;
        const i = Math.max(0, seq.findIndex(v => v.item.slug === open.item.slug));
        return <Player key="player" item={open.item} vertical={open.vertical} onClose={() => setOpen(null)}
          nav={{ pos: i + 1, total: n, prev: () => setOpen(seq[(i - 1 + n) % n]), next: () => setOpen(seq[(i + 1) % n]) }} />;
      })()}</AnimatePresence>
    </section>
  );
}
