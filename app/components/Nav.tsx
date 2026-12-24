'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { links } from '../data';
import QuickBar from './QuickBar';
import Sound from './Sound';
import LocalTime from './LocalTime';
import ThemeToggle from './ThemeToggle';

const items = [['About', '#about'], ['Work', '#work'], ['Videos', '/videos/'], ['Case studies', '/case-studies/'], ['Services', '#services'], ['Pricing', '/pricing/'], ['Experience', '#credits'], ['Reviews', '#reviews'], ['Contact', '#contact']];

// Small line next to each name in the phone menu.
const about: Record<string, string> = { '#about': 'Who I am', '#work': 'Featured projects', '/videos/': 'Watch all my videos', '/case-studies/': 'My process', '#services': 'What I can make', '/pricing/': 'Calculate your price', '#credits': 'My past jobs', '#reviews': 'What clients say', '#contact': 'Tell me your idea' };
type Closer = { onclose: (() => void) | null; destroy: () => void };

export default function Nav({ home = true, page = '/videos/' }: { home?: boolean; page?: string }) {
  const to = (h: string) => (h.startsWith('#') && !home ? '/' + h : h);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(home ? '#about' : page === '/reviews/' ? '#reviews' : page);
  const [scrolled, setScrolled] = useState(false);
  // A window made wide enough for the full menu closes the small one (its button is gone there; 980px in globals.css).
  useEffect(() => {
    const wide = matchMedia('(min-width: 980px)');
    const on = () => { if (wide.matches) setOpen(false); };
    wide.addEventListener('change', on);
    return () => wide.removeEventListener('change', on);
  }, []);
  useEffect(() => {
    if (!home) { const on = () => setScrolled(scrollY > 40); on(); addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on); }
    const ids = items.filter(([, h]) => h.startsWith('#')).map(([, h]) => h.slice(1));
    const secs = ids.map(id => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    // The current section is the last one that has reached the middle of the screen, also after a big jump.
    let raf = 0;
    const mark = () => { raf = 0; let now = ids[0]; for (const el of secs) if (el.getBoundingClientRect().top <= innerHeight * 0.5) now = el.id; setActive('#' + now); };
    const on = () => { setScrolled(scrollY > 40); if (!raf) raf = requestAnimationFrame(mark); };
    on(); addEventListener('scroll', on, { passive: true });
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', on); };
  }, [home]);
  // Menu link: unlock the page first, then move to the section, so the phone never keeps a half-locked scroll.
  const go = (e: React.MouseEvent, h: string) => {
    setOpen(false);
    document.documentElement.classList.remove('menu-open');
    if (!home || !h.startsWith('#')) return; // another page: let the browser go there
    e.preventDefault();
    const el = document.getElementById(h.slice(1));
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (el) {
        // Far away: jump most of the way, then glide the last part.
        const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, far = el.getBoundingClientRect().top;
        if (!calm && Math.abs(far) > innerHeight * 2) scrollBy({ top: far - Math.sign(far) * innerHeight * 0.8, behavior: 'instant' });
        el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
      }
    }));
  };
  // Keep the address clean: once the browser has moved to a section, "#credits" and the like are taken out of it.
  // Reviews load during that scroll and push the page down, so the position is set once more when it stops,
  // unless the visitor has started scrolling. "#rules" stays: it opens the rules window and can be shared.
  useEffect(() => {
    let t = 0, moved = false;
    const own = () => { moved = true; };
    const kinds = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    const settle = () => {
      clearInterval(t);
      const id = location.hash.slice(1);
      if (!id || id === 'rules') return;
      moved = false;
      let last = -1, still = 0, n = 0;
      t = window.setInterval(() => {
        still = Math.abs(scrollY - last) < 1 ? still + 1 : 0;
        last = scrollY;
        if (still < 4 && ++n < 50 && !moved) return;
        clearInterval(t);
        if (!moved) document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });
        if (location.hash.slice(1) === id) history.replaceState(history.state, '', location.pathname + location.search);
      }, 100);
    };
    kinds.forEach(k => addEventListener(k, own, { passive: true }));
    if (document.readyState === 'complete') settle(); else addEventListener('load', settle, { once: true });
    addEventListener('hashchange', settle);
    return () => { clearInterval(t); kinds.forEach(k => removeEventListener(k, own)); removeEventListener('load', settle); removeEventListener('hashchange', settle); };
  }, []);
  // While the phone menu is open: the page behind can't scroll, and Escape closes it.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    html.classList.add('menu-open');
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('keydown', key);
    // The Android back button closes the menu instead of leaving the page.
    const CW = (window as unknown as { CloseWatcher?: new () => Closer }).CloseWatcher;
    const cw = CW ? new CW() : null;
    if (cw) cw.onclose = () => setOpen(false);
    return () => { cw?.destroy(); html.classList.remove('menu-open'); removeEventListener('keydown', key); };
  }, [open]);
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className={`nav${scrolled ? ' solid' : ''}`}>
        <a href={home ? '#top' : '/'} className="logo"><span className="logo-full" aria-hidden="true">MD TANVIR AHMED SHUVO</span><span className="logo-mark" aria-hidden="true">TS<i>.</i></span><span className="sr-only">{home ? 'Md Tanvir Ahmed Shuvo, back to top' : 'Md Tanvir Ahmed Shuvo, home page'}</span></a>
        <nav aria-label="Main" className="pills">
          {items.map(([t, h]) => (
            <a key={h} href={to(h)} className={active === h ? 'on' : ''} aria-current={active === h ? 'true' : undefined}>
              {/* a shorter name where nine items barely fit */}
              {h === '/case-studies/' ? <><span className="pill-l">{t}</span><span className="pill-s">Cases</span></> : <span>{t}</span>}
            </a>
          ))}
        </nav>
        <div className="nav-end">
        <Sound />
        <ThemeToggle />
        <LocalTime className="nav-clock" />
        <button className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          <span className={open ? 'x' : ''} />
        </button>
        </div>
      </header>
      <AnimatePresence>
        {open && <motion.div key="veil" className="menu-veil" aria-hidden="true" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} />}
        {open && (
          <motion.nav key="menu" id="menu" className="menu" aria-label="Menu"
            initial={{ opacity: 0, scale: 0.92, y: -10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -8, transition: { duration: 0.16, ease: 'easeIn' } }} transition={{ type: 'spring', stiffness: 460, damping: 36 }}>
            <div className="menu-top"><span className="menu-k mono">Menu</span><LocalTime className="menu-clock" /></div>
            <ul className="menu-list">
              {items.map(([t, h], i) => (
                <motion.li key={h} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.03 + i * 0.018, duration: 0.28, ease: 'easeOut' }}>
                  <a href={to(h)} onClick={e => go(e, h)} className={active === h ? 'on' : ''} aria-current={active === h ? 'true' : undefined}>
                    <small className="mono">0{i + 1}</small><span className="menu-t">{t}</span>
                    {active === h ? <em className="menu-here mono">You&rsquo;re here</em> : <span className="menu-d">{about[h]}</span>}
                    {h === '/videos/' ? <span className="menu-arr menu-play" aria-hidden="true">▶</span> : <span className="menu-arr" aria-hidden="true">{home && h.startsWith('#') ? '↓' : '↗'}</span>}
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="menu-foot">
              <a className="btn-pill" href={to('#contact')} onClick={e => go(e, '#contact')}>Start a project<span className="arr">↗</span></a>
              <div className="menu-soc">
                <a className="menu-mail" href={`mailto:${links.email}`}>Email</a>
                <a href={links.upwork} target="_blank" rel="noopener">Upwork</a>
                <a href={links.linkedin} target="_blank" rel="noopener">LinkedIn</a>
                <a href={links.drive} target="_blank" rel="noopener">Drive</a>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
      <QuickBar />
    </>
  );
}
