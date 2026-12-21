'use client';
import { useEffect, useState } from 'react';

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
    return () => mo.disconnect();
  }, []);
  const toggle = () => {
    const html = document.documentElement;
    const next = !html.classList.contains('light');
    html.classList.add('theme-anim');
    html.classList.toggle('light', next);
    html.style.colorScheme = next ? 'light' : 'dark';
    try { localStorage.setItem('theme', next ? 'light' : 'dark'); } catch {}
    window.setTimeout(() => html.classList.remove('theme-anim'), 500);
  };
  return (
    <button type="button" className="theme-btn" onClick={toggle} aria-pressed={light}
      aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'} title={light ? 'Dark mode' : 'Light mode'}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tb-sun"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" /></svg>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tb-moon"><path d="M20.2 14.6A8.3 8.3 0 0 1 9.4 3.8a8.3 8.3 0 1 0 10.8 10.8Z" /></svg>
    </button>
  );
}
