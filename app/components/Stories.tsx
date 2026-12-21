'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/** A work update Tanvir posts from /stories-admin/. Stored by the Worker in KV. */
export type Story = { id: string; type: 'image' | 'video'; mime: string; size: number; w: number; h: number; dur: number; caption: string; link: string; date: string; poster: boolean };

const SEEN = 'stories-seen';
const IMAGE_MS = 6000;
export const storyMedia = (s: Story) => `/api/stories/media/${s.id}`;
export const storyThumb = (s: Story) => (s.poster ? `/api/stories/poster/${s.id}` : storyMedia(s));

export function ago(iso: string) {
  const m = Math.max(0, (Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 60) return `${Math.max(1, Math.round(m))}m`;
  if (m < 60 * 24) return `${Math.round(m / 60)}h`;
  if (m < 60 * 24 * 7) return `${Math.round(m / 1440)}d`;
  return new Date(iso).toLocaleDateString('en', { day: 'numeric', month: 'short' });
}
const shortLabel = (s: Story) => {
  const c = s.caption.trim();
  if (!c) return ago(s.date);
  return c.length > 14 ? c.slice(0, 13).trimEnd() + '…' : c;
};
const readSeen = (): string[] => { try { return JSON.parse(localStorage.getItem(SEEN) || '[]'); } catch { return []; } };

/** Round story thumbnails under the hero. Hidden while there are no stories. */
export default function Stories() {
  const [list, setList] = useState<Story[]>([]);
  const [seen, setSeen] = useState<string[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const closeViewer = useCallback(() => setOpen(null), []);

  useEffect(() => {
    let live = true;
    setSeen(readSeen());
    fetch('/api/stories').then(r => (r.ok ? r.json() : null)).then(d => { if (live && d && Array.isArray(d.stories)) setList(d.stories); }).catch(() => {});
    return () => { live = false; };
  }, []);

  const markSeen = useCallback((id: string) => {
    setSeen(prev => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id].slice(-200);
      try { localStorage.setItem(SEEN, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  if (!list.length) return null;
  const firstUnseen = list.findIndex(s => !seen.includes(s.id));
  const allSeen = firstUnseen === -1;

  return (
    <section className="stories" aria-label="Stories: latest work updates">
      <div className="stories-head">
        <span className="stories-k mono"><i aria-hidden="true" />Stories</span>
        <span className="stories-sub">Latest work &amp; updates</span>
        {!allSeen && <button type="button" className="stories-play" onClick={() => setOpen(firstUnseen)}>Watch new <span aria-hidden="true">▶</span></button>}
      </div>
      <ul className="stories-row">
        {list.map((s, i) => {
          const isSeen = seen.includes(s.id);
          const fresh = Date.now() - new Date(s.date).getTime() < 48 * 3600 * 1000;
          return (
            <li key={s.id}>
              <button type="button" className={`story-dot${isSeen ? ' seen' : ''}`} onClick={() => setOpen(i)}
                aria-label={`${isSeen ? '' : 'New: '}${s.type === 'video' ? 'Video' : 'Photo'} story${s.caption ? ': ' + s.caption : ''}, posted ${ago(s.date)} ago`}>
                <span className="story-ring"><span className="story-img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={storyThumb(s)} alt="" loading="lazy" decoding="async" />
                  {s.type === 'video' && <i className="story-vid" aria-hidden="true" />}
                </span></span>
                {fresh && !isSeen && <span className="story-new mono" aria-hidden="true">New</span>}
                <span className="story-cap">{shortLabel(s)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {open !== null && <StoryViewer list={list} start={open} onSeen={markSeen} onClose={closeViewer} />}
    </section>
  );
}

/** Full-screen player, like Instagram: tap right = next, tap left = back, hold = pause, swipe down or Esc = close. */
export function StoryViewer({ list, start, onSeen, onClose }: { list: Story[]; start: number; onSeen: (id: string) => void; onClose: () => void }) {
  const [i, setI] = useState(start);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [loading, setLoading] = useState(true);
  const vid = useRef<HTMLVideoElement>(null);
  const shell = useRef<HTMLDivElement>(null);
  const elapsed = useRef(0);
  const holdTimer = useRef<number | null>(null);
  const held = useRef(false);
  const startY = useRef<number | null>(null);
  const [dragY, setDragY] = useState(0);
  const s = list[i];

  const close = useCallback(() => onClose(), [onClose]);
  const next = useCallback(() => { if (i < list.length - 1) setI(i + 1); else close(); }, [i, list.length, close]);
  const prev = useCallback(() => { if (i > 0) setI(i - 1); else { elapsed.current = 0; setProgress(0); if (vid.current) vid.current.currentTime = 0; } }, [i]);

  // new story: reset timers, mark seen
  useEffect(() => { elapsed.current = 0; setProgress(0); setLoading(true); onSeen(s.id); }, [s.id, onSeen]);

  // photos run on a timer; videos follow their own playback
  useEffect(() => {
    if (s.type !== 'image' || paused || loading) return;
    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      elapsed.current += now - last; last = now;
      const p = Math.min(1, elapsed.current / IMAGE_MS);
      setProgress(p);
      if (p >= 1) { next(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [s.id, s.type, paused, loading, next]);

  useEffect(() => {
    const v = vid.current; if (!v || s.type !== 'video') return;
    if (paused || loading) v.pause(); else v.play().catch(() => { v.muted = true; setMuted(true); v.play().catch(() => {}); });
  }, [paused, loading, s.id, s.type]);
  useEffect(() => { if (vid.current) vid.current.muted = muted; }, [muted, s.id]);

  // lock page scroll, keys, phone back button, focus
  useEffect(() => {
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const before = document.activeElement as HTMLElement | null;
    shell.current?.focus();
    history.pushState({ story: true }, '');
    const onPop = () => onClose();
    addEventListener('popstate', onPop);
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      removeEventListener('popstate', onPop);
      if (history.state && history.state.story) history.back();
      before?.focus?.();
    };
  }, [onClose]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === ' ' || e.key === 'k') { e.preventDefault(); setPaused(p => !p); }
      else if (e.key === 'm') setMuted(m => !m);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [close, next, prev]);
  // pause when the tab is hidden
  useEffect(() => { const v = () => { if (document.hidden) setPaused(true); }; document.addEventListener('visibilitychange', v); return () => document.removeEventListener('visibilitychange', v); }, []);
  // warm up the next story
  useEffect(() => {
    const n = list[i + 1]; if (!n) return;
    if (n.type === 'image') { const im = new Image(); im.src = storyMedia(n); }
    else if (n.poster) { const im = new Image(); im.src = storyThumb(n); }
  }, [i, list]);

  const down = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    startY.current = e.clientY; held.current = false;
    holdTimer.current = window.setTimeout(() => { held.current = true; setPaused(true); }, 220);
  };
  const move = (e: React.PointerEvent) => { if (startY.current !== null) setDragY(Math.max(0, e.clientY - startY.current)); };
  const up = (e: React.PointerEvent) => {
    if (startY.current === null) return;
    if (holdTimer.current) clearTimeout(holdTimer.current);
    const dy = e.clientY - startY.current; startY.current = null; setDragY(0);
    if (dy > 110) { close(); return; }
    if (held.current) { held.current = false; setPaused(false); return; }
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    if (e.clientX - r.left < r.width * 0.32) prev(); else next();
  };
  const cancel = () => { if (holdTimer.current) clearTimeout(holdTimer.current); startY.current = null; setDragY(0); if (held.current) { held.current = false; setPaused(false); } };

  const host = (() => { try { return s.link ? new URL(s.link).hostname.replace(/^www\./, '') : ''; } catch { return ''; } })();

  return createPortal(
    <div className="sv" role="dialog" aria-modal="true" aria-label={`Story ${i + 1} of ${list.length}`} ref={shell} tabIndex={-1}
      onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div className="sv-bg" aria-hidden="true" style={{ backgroundImage: `url(${s.type === 'image' ? storyMedia(s) : storyThumb(s)})` }} />
      <div className="sv-card" style={{ transform: dragY ? `translateY(${dragY}px) scale(${1 - dragY / 2000})` : undefined, opacity: dragY ? 1 - dragY / 600 : undefined }}>
        <div className="sv-bars" aria-hidden="true">
          {list.map((x, k) => <span key={x.id}><i style={{ transform: `scaleX(${k < i ? 1 : k === i ? progress : 0})` }} /></span>)}
        </div>
        <div className="sv-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="sv-av" src="/me-avatar.webp" alt="" />
          <span className="sv-name">Tanvir Shuvo</span>
          <span className="sv-time">{ago(s.date)}</span>
          <span className="sv-sp" />
          {s.type === 'video' && <button type="button" className="sv-btn" onClick={() => setMuted(m => !m)} aria-label={muted ? 'Turn sound on' : 'Mute'} aria-pressed={!muted}>
            {muted ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" /><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" /><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>}
          </button>}
          <button type="button" className="sv-btn" onClick={() => setPaused(p => !p)} aria-label={paused ? 'Play' : 'Pause'}>
            {paused ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /></svg>
              : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" /></svg>}
          </button>
          <button type="button" className="sv-btn" onClick={close} aria-label="Close stories">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
          </button>
        </div>

        <div className="sv-stage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel} onPointerLeave={e => { if (startY.current !== null) up(e); }}
          onContextMenu={e => e.preventDefault()}>
          {s.type === 'image'
            // eslint-disable-next-line @next/next/no-img-element
            ? <img key={s.id} className="sv-media" src={storyMedia(s)} alt={s.caption || 'Story photo'} onLoad={() => setLoading(false)} onError={() => setLoading(false)} draggable={false} />
            : <video key={s.id} ref={vid} className="sv-media" src={storyMedia(s)} poster={s.poster ? storyThumb(s) : undefined} playsInline muted={muted} preload="auto"
              aria-label={s.caption || 'Story video'}
              onCanPlay={() => setLoading(false)} onError={() => setLoading(false)}
              onTimeUpdate={e => { const v = e.currentTarget; if (v.duration) setProgress(v.currentTime / v.duration); }}
              onEnded={next} />}
          {loading && <span className="sv-spin" aria-hidden="true" />}
          {paused && !loading && <span className="sv-paused mono" aria-hidden="true">Paused</span>}
        </div>

        {(s.caption || s.link) && <div className="sv-foot">
          {s.caption && <p className="sv-cap">{s.caption}</p>}
          {s.link && <a className="sv-link" href={s.link} target={host === 'tanvirahmedshuvo.com' ? undefined : '_blank'} rel="noopener" onClick={() => setPaused(true)}>
            {host === 'tanvirahmedshuvo.com' ? 'View project' : `Open ${host}`} <span aria-hidden="true">↗</span></a>}
        </div>}
        <span className="sr-only" aria-live="polite">{`Story ${i + 1} of ${list.length}${s.caption ? ': ' + s.caption : ''}`}</span>
      </div>
      {i > 0 && <button type="button" className="sv-nav prev" onClick={prev} aria-label="Previous story">‹</button>}
      <button type="button" className="sv-nav next" onClick={next} aria-label={i < list.length - 1 ? 'Next story' : 'Close stories'}>›</button>
    </div>,
    document.body,
  );
}
