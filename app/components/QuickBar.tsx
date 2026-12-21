'use client';
import { useEffect, useState } from 'react';

/**
 * Floating helpers once the visitor scrolls past the hero:
 * phones get "Start a project" (the top bar hides it in the menu) plus back-to-top;
 * computers get back-to-top only. Hidden while the contact section is on screen,
 * while the phone menu is open, while the visitor is typing, and while scrolling down
 * (so it never sits on top of what they are reading); it comes back on the way up.
 */
export default function QuickBar() {
  const [show, setShow] = useState(false);
  const [atContact, setAtContact] = useState(false);
  const [typing, setTyping] = useState(false);
  const [down, setDown] = useState(false);
  useEffect(() => {
    let last = scrollY;
    const on = () => {
      const y = scrollY;
      setShow(y > innerHeight * 0.8);
      if (Math.abs(y - last) > 8) { setDown(y > last); last = y; }
    };
    on(); addEventListener('scroll', on, { passive: true });
    const c = document.getElementById('contact');
    const io = c ? new IntersectionObserver(([e]) => setAtContact(e.isIntersecting), { rootMargin: '0px 0px -30% 0px' }) : null;
    if (c && io) io.observe(c);
    const focus = (e: FocusEvent) => setTyping(!!(e.target as HTMLElement).matches?.('input, textarea, select'));
    const blur = () => setTyping(false);
    addEventListener('focusin', focus); addEventListener('focusout', blur);
    return () => { removeEventListener('scroll', on); io?.disconnect(); removeEventListener('focusin', focus); removeEventListener('focusout', blur); };
  }, []);
  const top = () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const visible = show && !atContact && !typing && !down;
  return (
    <div className={`qbar${visible ? ' in' : ''}`} aria-hidden={!visible}>
      <a className="qbar-cta btn-pill" href="#contact" tabIndex={visible ? 0 : -1}>Start a project<span className="arr">↗</span></a>
      <button className="qbar-top" onClick={top} aria-label="Back to top" tabIndex={visible ? 0 : -1}>↑</button>
    </div>
  );
}
