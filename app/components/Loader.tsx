'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

/** Film-leader countdown, shown once per visit. */
export default function Loader() {
  const [n, setN] = useState<number | null>(3);
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || sessionStorage.getItem('seen')) { setN(null); return; }
    sessionStorage.setItem('seen', '1');
    const t = [setTimeout(() => setN(2), 450), setTimeout(() => setN(1), 900), setTimeout(() => setN(null), 1350)];
    return () => t.forEach(clearTimeout);
  }, []);
  return (
    <AnimatePresence>
      {n !== null && (
        <motion.div className="loader" aria-hidden="true"
          exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}>
          <div className="leader">
            <span className="sweep" key={n} />
            <span className="cross" />
            <span className="ring r1" /><span className="ring r2" />
            <b>{n}</b>
          </div>
          <span className="loader-cap mono">Tanvir Shuvo · Reel 2026</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
