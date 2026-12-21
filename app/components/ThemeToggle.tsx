'use client';
import { useEffect, useState, type MouseEvent } from 'react';

/**
 * Keyframes for a water-like ripple: a circle whose edge wobbles with two waves running in
 * opposite directions. It grows from the button and the waves calm down as it fills the screen.
 */
function waterWave(x: number, y: number, rad: number) {
  const N = 96, F = 30, frames: string[] = [];
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  for (let f = 0; f <= F; f++) {
    const t = f / F, e = ease(t);
    const R = e * rad * 1.12;
    const A = f === F ? 0 : Math.min(Math.min(44, 12 + rad * 0.03), R * 0.12) * Math.sin(Math.PI * Math.min(1, t * 1.15));
    const pts: string[] = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const r = Math.max(0, R + A * (0.62 * Math.sin(7 * a + t * 9 * Math.PI) + 0.38 * Math.sin(12 * a - t * 7 * Math.PI)));
      pts.push(`${(x + r * Math.cos(a)).toFixed(1)}px ${(y + r * Math.sin(a)).toFixed(1)}px`);
    }
    frames.push(`polygon(${pts.join(',')})`);
  }
  return frames;
}

/** Switch the theme. With an origin point, the new theme spreads out from it in a circle. */
function apply(next: boolean, save: boolean, from: { x: number; y: number } | null) {
  const html = document.documentElement;
  if (save) { try { localStorage.setItem('theme', next ? 'light' : 'dark'); } catch {} }
  if (html.classList.contains('light') === next) return;
  const swap = () => { html.classList.toggle('light', next); html.style.colorScheme = next ? 'light' : 'dark'; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } };
  if (from && doc.startViewTransition && !reduce) {
    const rad = Math.hypot(Math.max(from.x, innerWidth - from.x), Math.max(from.y, innerHeight - from.y));
    html.classList.add('theme-vt');
    const vt = doc.startViewTransition(swap);
    vt.ready.then(() => {
      html.animate({ clipPath: waterWave(from.x, from.y, rad) },
        { duration: 1100, easing: 'linear', pseudoElement: '::view-transition-new(root)' });
    }).catch(() => {});
    vt.finished.finally(() => html.classList.remove('theme-vt'));
    return;
  }
  // Fallback (older browsers): a soft colour fade
  if (!reduce) html.classList.add('theme-anim');
  swap();
  window.setTimeout(() => html.classList.remove('theme-anim'), 700);
}

/** One button to switch between the dark site (default) and the light version. The choice is remembered. */
export default function ThemeToggle() {
  const [light, setLight] = useState(false);
  useEffect(() => {
    // Follow the page's real theme, so the navbar and menu buttons always agree.
    const html = document.documentElement;
    const sync = () => {
      const on = html.classList.contains('light');
      setLight(on);
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', on ? '#f4f2ee' : '#0a0a0c');
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(html, { attributes: true, attributeFilter: ['class'] });
    // No choice saved yet: follow the device theme, also when it changes (e.g. auto dark at night).
    const mq = matchMedia('(prefers-color-scheme: light)');
    const onSys = () => {
      let saved: string | null = null;
      try { saved = localStorage.getItem('theme'); } catch {}
      if (!saved) apply(mq.matches, false, null);
    };
    mq.addEventListener('change', onSys);
    return () => { mo.disconnect(); mq.removeEventListener('change', onSys); };
  }, []);
  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    apply(!document.documentElement.classList.contains('light'), true, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
  };
  return (
    <button type="button" className="theme-btn" onClick={toggle} aria-pressed={light}
      aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'} title={light ? 'Dark mode' : 'Light mode'}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tb-sun"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" /></svg>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tb-moon"><path d="M20.2 14.6A8.3 8.3 0 0 1 9.4 3.8a8.3 8.3 0 1 0 10.8 10.8Z" /></svg>
    </button>
  );
}
