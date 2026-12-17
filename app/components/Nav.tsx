'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

const items = [['About', '#about'], ['Work', '#work'], ['Videos', '/videos/'], ['Services', '#services'], ['Experience', '#credits'], ['Contact', '#contact']];

export default function Nav({ home = true }: { home?: boolean }) {
  const to = (h: string) => (h.startsWith('#') && !home ? '/' + h : h);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(home ? '#about' : '/videos/');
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
  return (
    <>
      <header className={`nav${scrolled ? ' solid' : ''}`}>
        <a href={home ? '#top' : '/'} className="logo" aria-label="Md Tanvir Ahmed Shuvo, back to top">MD TANVIR AHMED SHUVO</a>
        <nav aria-label="Main" className="pills">
          {items.map(([t, h]) => (
            <a key={h} href={to(h)} className={active === h ? 'on' : ''} aria-current={active === h ? 'true' : undefined}>
              <span>{t}</span>
            </a>
          ))}
        </nav>
        <a className="cta" href={to('#contact')} data-cursor="Hi!">Start a project<span className="arr">↗</span></a>
        <button className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          <span className={open ? 'x' : ''} />
        </button>
      </header>
      <AnimatePresence>
        {open && (
          <motion.nav id="menu" className="menu" aria-label="Menu"
            initial={{ clipPath: 'circle(0% at 100% 0%)' }} animate={{ clipPath: 'circle(150% at 100% 0%)' }}
            exit={{ clipPath: 'circle(0% at 100% 0%)' }} transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}>
            {items.map(([t, h], i) => (
              <motion.a key={h} href={to(h)} onClick={() => setOpen(false)}
                initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 + i * 0.05 }}>
                <small className="mono">0{i + 1}</small>{t}
              </motion.a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
