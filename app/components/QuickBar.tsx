'use client';
import { useEffect, useState } from 'react';

/**
 * Back to top on computers, once the visitor scrolls past the hero (phones have the dock's Home button).
 * Hidden near the contact section, while typing and while scrolling down.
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
      <button className="qbar-top" onClick={top} aria-label="Back to top" tabIndex={visible ? 0 : -1}>↑</button>
    </div>
  );
}
