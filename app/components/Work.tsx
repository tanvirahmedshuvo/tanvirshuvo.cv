'use client';
import { keepWords } from '../text';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import Reveal from './Reveal';
import Label from './Label';
import { links, reels, works, type WorkItem } from '../data';

/** Full video with sound, in a dialog. */
export function Player({ item, onClose, vertical, nav, onEnded }: {
  item: WorkItem; onClose: () => void; vertical?: boolean;
  /** Previous / next within the visible list. `more: false` hides the "Video page" link; `ends: true` greys out the buttons at the first and last video. */
  nav?: { pos: number; total: number; prev: () => void; next: () => void; more?: boolean; ends?: boolean };
  onEnded?: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const cb = useRef(onClose);
  cb.current = onClose;
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (!d.open) d.showModal();
    const close = () => cb.current();
    d.addEventListener('close', close);
    return () => d.removeEventListener('close', close);
  }, []);
  const navRef = useRef(nav);
  navRef.current = nav;
  useEffect(() => {
    const d = ref.current; if (!d) return;
    const key = (e: KeyboardEvent) => {
      const n = navRef.current; if (!n || (e.target as HTMLElement).tagName === 'VIDEO') return;
      if (e.key === 'ArrowRight') { e.preventDefault(); n.next(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); n.prev(); }
    };
    d.addEventListener('keydown', key);
    return () => d.removeEventListener('keydown', key);
  }, []);
  return (
    <motion.dialog ref={ref} className={`player${vertical ? ' vertical' : ''}${item.square ? ' sq' : ''}`} aria-label={`${item.title} video`}
      onClick={e => { if (e.target === e.currentTarget) ref.current?.close(); }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="player-in" initial={{ scale: 0.92, y: 30 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
        <div className="player-bar">
          <span><b>{item.title}</b> · {item.client}</span>
          <button onClick={() => ref.current?.close()} aria-label="Close video">✕</button>
        </div>
        <video key={item.slug} src={item.src} poster={item.poster} controls autoPlay playsInline onEnded={onEnded} />
        {nav && (
          <div className="player-nav">
            <button onClick={nav.prev} aria-disabled={(nav.ends && nav.pos === 1) || undefined} aria-label="Previous video"><span aria-hidden="true">←</span> Prev</button>
            <span className="player-pos mono" aria-live="polite">{nav.pos} / {nav.total}</span>
            <button onClick={nav.next} aria-disabled={(nav.ends && nav.pos === nav.total) || undefined} aria-label="Next video">Next <span aria-hidden="true">→</span></button>
            {nav.more !== false && <a className="player-more" href={`/videos/${item.slug}/`}>Video page <span aria-hidden="true">↗</span></a>}
          </div>
        )}
      </motion.div>
    </motion.dialog>
  );
}

/** Grid card: plays a muted preview while hovered, opens the player on click. */
export function Card({ item, i, onOpen, reel }: { item: WorkItem; i: number; onOpen: (w: WorkItem) => void; reel?: boolean }) {
  const v = useRef<HTMLVideoElement>(null);
  const [hot, setHot] = useState(false);
  const enter = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = v.current; if (!el) return;
    if (!el.src) { el.src = item.src; el.currentTime = item.preview ?? 0; }
    setHot(true); el.play().catch(() => {});
  };
  const leave = () => { setHot(false); v.current?.pause(); };
  return (
    <Reveal as="li" className={reel ? 'reel-card' : `card${i % 2 ? ' off' : ''}`} delay={reel ? (i % 5) * 0.04 : (i % 2) * 0.1}>
      <button className={`card-media${item.square ? ' sq' : ''}`} onClick={() => onOpen(item)} onPointerEnter={enter} onPointerLeave={leave}
        data-cursor="Play" aria-label={`Play ${item.title}, ${item.length}${item.lang ? `, ${item.lang}` : ''}`}>
        <img src={item.poster} alt="" loading="lazy" width={reel ? 540 : 1280} height={reel ? 960 : 720} />
        <video ref={v} muted playsInline loop preload="none" className={hot ? 'on' : ''} aria-hidden="true" />
        <span className="card-len mono" aria-hidden="true">{item.length}{item.lang && ` · ${item.lang}`}</span>
        <span className="card-play" aria-hidden="true"><span className="tri" /></span>
      </button>
      <div className="card-txt">
        <h3><a href={`/videos/${item.slug}/`}>{item.title}</a></h3>
        <span className="card-client">{item.client}</span>
        <p>{keepWords(item.blurb)}</p>
        <div className="tags">{item.tags.map(t => <span key={t}>{t}</span>)}</div>
      </div>
    </Reveal>
  );
}

export default function Work() {
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<WorkItem | null>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: box, offset: ['start end', 'center center'] });
  const scale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0.8, 1]);
  const rotateX = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 18, 0]);
  const [featured, ...rest] = works;

  return (
    <section className="work sec" id="work">
      <div className="head-row">
        <Reveal><Label>Some recent work</Label></Reveal>
        <Reveal as="h2" delay={0.05}>Featured projects, frame by frame</Reveal>
      </div>

      <div className="persp">
        <motion.div ref={box} className="reel" style={{ scale, rotateX }}>
          <img src={featured.poster} alt="" width={1280} height={720} />
          <button className="reel-play" onClick={() => setOpen(featured)} data-cursor="Play" aria-label={`Play ${featured.title}, ${featured.length}`}>
            <span className="reel-btn"><span className="tri" /></span>
            <span className="reel-title" aria-hidden="true">{featured.title}</span>
          </button>
        </motion.div>
      </div>

      <div className="work-meta">
        <Reveal>
          <h3><a href={`/videos/${featured.slug}/`}>{featured.title}</a> · {featured.client}</h3>
          <p>{keepWords(featured.blurb)}</p>
          <div className="tags">{featured.tags.map(t => <span key={t}>{t}</span>)}<span>{featured.length} · 16:9</span></div>
        </Reveal>
      </div>

      <ul className="cards">
        {rest.map((w, i) => <Card key={w.slug} item={w} i={i} onOpen={setOpen} />)}
      </ul>

      <Reveal className="more-wrap">
        <a className="all-btn" href="/videos/" data-cursor="Watch">
          <span className="all-k">See all videos</span>
          <span className="all-t">{works.length + reels.length} projects · promos, ads, explainers &amp; reels</span>
          <span className="arr big">→</span>
        </a>
        <a className="more-card" href={links.drive} target="_blank" rel="noopener" data-cursor="Open">
          <span className="more-k">More work</span>
          <span className="more-t">Promos, reels and motion graphics in full quality on Google Drive</span>
          <span className="arr big">→</span>
        </a>
      </Reveal>

      <AnimatePresence>{open && (() => {
        const i = works.indexOf(open), n = works.length;
        return <Player key="player" item={open} onClose={() => setOpen(null)}
          nav={{ pos: i + 1, total: n, prev: () => setOpen(works[(i - 1 + n) % n]), next: () => setOpen(works[(i + 1) % n]) }} />;
      })()}</AnimatePresence>
    </section>
  );
}
