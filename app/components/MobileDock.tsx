'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { links } from '../data';

type Props = {
  home: boolean; active: string; open: boolean; setOpen: (v: boolean) => void;
  to: (h: string) => string; go: (e: React.MouseEvent, h: string) => void;
};
const ICONS = {
  home: 'M4 11.2 12 4l8 7.2V19a1.4 1.4 0 0 1-1.4 1.4H15v-5.6H9v5.6H5.4A1.4 1.4 0 0 1 4 19z',
  work: 'M4 6.5h16v11H4zM10.3 9.3v5.4l4.4-2.7z',
  price: 'M12.3 4H20v7.7l-8.3 8.3L4 12.3zM16.3 7.7h.01',
  hire: 'M4 5.5h16v10.8h-7.4L8 20v-3.7H4zM8.5 11h7M12 7.7v6.6',
  user: 'M12 11.5a3.8 3.8 0 1 0 0-7.6 3.8 3.8 0 0 0 0 7.6zM4.8 20c.7-3.6 3.6-5.4 7.2-5.4s6.5 1.8 7.2 5.4',
  spark: 'M12 4l1.9 6.1L20 12l-6.1 1.9L12 20l-1.9-6.1L4 12l6.1-1.9z',
  bag: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  star: 'M12 4l2.4 5.1 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.8l5.6-.7z',
};
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

const tiles: [string, string, string, string][] = [
  ['About', 'Who I am', '#about', ICONS.user],
  ['Services', 'What I can make', '#services', ICONS.spark],
  ['Experience', 'Where I worked', '#credits', ICONS.bag],
  ['Reviews', 'What clients say', '#reviews', ICONS.star],
];
const ease = [0.16, 1, 0.3, 1] as const;

/** Phones and tablets: a floating bar at the bottom, in reach of the thumb. "Menu" lifts a sheet with the other pages. */
export default function MobileDock({ home, active, open, setOpen, to, go }: Props) {
  const [slim, setSlim] = useState(false);
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    let last = scrollY;
    const on = () => {
      const y = scrollY;
      if (y < 80) setSlim(false);
      else if (Math.abs(y - last) > 8) setSlim(y > last);
      if (Math.abs(y - last) > 8) last = y;
    };
    // The keyboard needs the room while someone types.
    const focus = (e: FocusEvent) => setTyping(!!(e.target as HTMLElement).matches?.('textarea, input:not([type=range]):not([type=checkbox]):not([type=radio])'));
    const blur = () => setTyping(false);
    addEventListener('scroll', on, { passive: true });
    addEventListener('focusin', focus); addEventListener('focusout', blur);
    return () => { removeEventListener('scroll', on); removeEventListener('focusin', focus); removeEventListener('focusout', blur); };
  }, []);

  const here = open ? 'menu' : home ? (active === '#work' ? 'work' : active === '#contact' ? 'hire' : 'home')
    : active === '/pricing/' ? 'price' : active === '/videos/' ? 'work' : '';
  const link = (id: string, t: string, h: string, d: string) => (
    <a className={`dk-i${here === id ? ' on' : ''}`} href={h === '#top' && !home ? '/' : to(h)} onClick={e => go(e, h)} aria-current={here === id ? 'true' : undefined}>
      {here === id && <motion.span className="dk-pill" layoutId="dk-pill" transition={{ duration: 0.45, ease }} />}
      <Icon d={d} /><span className="dk-t">{t}</span>
    </a>
  );
  return (
    <>
      <nav className={`dock${slim && !open ? ' slim' : ''}${typing ? ' away' : ''}`} aria-label="Quick menu">
        {link('home', 'Home', '#top', ICONS.home)}
        {link('work', 'Work', '#work', ICONS.work)}
        <a className="dk-hire" href={to('#contact')} onClick={e => go(e, '#contact')} aria-current={here === 'hire' ? 'true' : undefined}>
          <Icon d={ICONS.hire} /><span className="dk-t">Hire me</span>
        </a>
        {link('price', 'Pricing', '/pricing/', ICONS.price)}
        <button type="button" className={`dk-i dk-menu${open ? ' on' : ''}`} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open && <motion.span className="dk-pill" layoutId="dk-pill" transition={{ duration: 0.45, ease }} />}
          <span className={`dk-grid${open ? ' x' : ''}`} aria-hidden="true"><i /><i /><i /><i /></span>
          <span className="dk-t">{open ? 'Close' : 'Menu'}</span>
        </button>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div key="veil" className="sheet-veil" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} />
        )}
        {open && (
          <motion.nav key="sheet" id="menu" className="sheet" aria-label="Menu"
            initial={{ y: 60, opacity: 0, scale: 0.94 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 40, opacity: 0, scale: 0.96 }} transition={{ duration: 0.42, ease }}>
            <a className="sh-tile sh-img sh-videos" href="/videos/" onClick={e => go(e, '/videos/')} aria-current={!home && active === '/videos/' ? 'true' : undefined}>
              <img src="/work/showreel-9x16.webp" alt="" />
              <span className="sh-play" aria-hidden="true">▶</span>
              <span className="sh-txt"><b>Videos</b><small>Watch all my work</small></span>
            </a>
            {tiles.map(([t, s, h, d]) => (
              <a key={h} className="sh-tile" href={to(h)} onClick={e => go(e, h)} aria-current={active === h ? 'true' : undefined}>
                <Icon d={d} /><span className="sh-txt"><b>{t}</b><small>{s}</small></span>
              </a>
            ))}
            <a className="sh-tile sh-wide sh-img" href="/hook-game/" onClick={e => go(e, '/hook-game/')} aria-current={active === '/hook-game/' ? 'true' : undefined}>
              <img src="/hook/3a.webp" alt="" />
              <span className="sh-txt"><b>Can you spot the hook?</b><small>Play my 1-minute game</small></span>
              <span className="sh-arr" aria-hidden="true">↗</span>
            </a>
            <div className="sh-soc">
              <a href={`mailto:${links.email}`}>Email</a>
              <a href={links.upwork} target="_blank" rel="noopener">Upwork</a>
              <a href={links.linkedin} target="_blank" rel="noopener">LinkedIn</a>
              <a href={links.drive} target="_blank" rel="noopener">Drive</a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
