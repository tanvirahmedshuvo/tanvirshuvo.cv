'use client';
import { useEffect, useState } from 'react';
import MobileDock from './MobileDock';
import QuickBar from './QuickBar';
import Sound from './Sound';
import LocalTime from './LocalTime';
import ThemeToggle from './ThemeToggle';

const items = [['About', '#about'], ['Work', '#work'], ['Videos', '/videos/'], ['Services', '#services'], ['Pricing', '/pricing/'], ['Experience', '#credits'], ['Reviews', '#reviews'], ['Contact', '#contact']];

export default function Nav({ home = true, page = '/videos/' }: { home?: boolean; page?: string }) {
  const to = (h: string) => (h.startsWith('#') && !home ? '/' + h : h);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(home ? '#about' : page === '/reviews/' ? '#reviews' : page);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!home) { const on = () => setScrolled(scrollY > 40); on(); addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on); }
    const ids = items.filter(([, h]) => h.startsWith('#')).map(([, h]) => h.slice(1));
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive('#' + e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    ids.forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
    const on = () => setScrolled(scrollY > 40);
    on(); addEventListener('scroll', on, { passive: true });
    return () => { io.disconnect(); removeEventListener('scroll', on); };
  }, [home]);
  // Menu link: unlock the page first, then move to the section, so the phone never keeps a half-locked scroll.
  const go = (e: React.MouseEvent, h: string) => {
    setOpen(false);
    document.documentElement.classList.remove('menu-open');
    // Other pages have their own contact form; everything else with "#" lives on the homepage.
    const el = h.startsWith('#') && (home || h === '#contact') ? document.getElementById(h.slice(1)) : null;
    const top = home && h === '#top';
    if (!el && !top) return; // another page: let the browser go there
    e.preventDefault();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      // Far away: skip most of the page and glide only the last part, so it feels quick and never races past everything.
      const y = top ? 0 : el!.getBoundingClientRect().top + scrollY, gap = y - scrollY, near = innerHeight * 0.8;
      if (Math.abs(gap) > innerHeight * 2.5) scrollTo({ top: y - Math.sign(gap) * near, behavior: 'instant' });
      if (top) scrollTo({ top: 0, behavior }); else el!.scrollIntoView({ behavior, block: 'start' });
      history.replaceState(null, '', top ? location.pathname : h);
    }));
  };
  // While the phone menu is open: the page behind can't scroll, and Escape closes it.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    html.classList.add('menu-open');
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('keydown', key);
    return () => { html.classList.remove('menu-open'); removeEventListener('keydown', key); };
  }, [open]);
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className={`nav${scrolled ? ' solid' : ''}`}>
        <a href={home ? '#top' : '/'} className="logo"><span className="logo-full" aria-hidden="true">MD TANVIR AHMED SHUVO</span><span className="logo-mark" aria-hidden="true">TS<i>.</i></span><span className="sr-only">{home ? 'Md Tanvir Ahmed Shuvo, back to top' : 'Md Tanvir Ahmed Shuvo, home page'}</span></a>
        <nav aria-label="Main" className="pills">
          {items.map(([t, h]) => (
            <a key={h} href={to(h)} className={active === h ? 'on' : ''} aria-current={active === h ? 'true' : undefined}>
              <span>{t}</span>
            </a>
          ))}
        </nav>
        <div className="nav-end">
        <Sound />
        <ThemeToggle />
        <LocalTime className="nav-clock" />
        </div>
      </header>
      <MobileDock home={home} active={active} open={open} setOpen={setOpen} to={to} go={go} />
      <QuickBar />
    </>
  );
}
