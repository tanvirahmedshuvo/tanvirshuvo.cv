'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** Pauses the looping CSS animations of every section that is off screen, so phones only work on what is visible. */
export default function Still() {
  const path = usePathname();
  useEffect(() => {
    const io = new IntersectionObserver(es => {
      for (const e of es) (e.target as HTMLElement).toggleAttribute('data-still', !e.isIntersecting);
    }, { rootMargin: '150px 0px' });
    document.querySelectorAll('main > *').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [path]);
  return null;
}
