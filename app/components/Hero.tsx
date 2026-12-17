'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { links, reels, works } from '../data';

/** A band of work thumbnails orbiting the portrait. */
function Ring() {
  const thumbs = [...works.map(w => w.poster), ...reels.map(r => r.poster)];
  const cards = Array.from({ length: 14 }, (_, i) => thumbs[i % thumbs.length]);
  return (
    <div className="ring" aria-hidden="true">
      {cards.map((src, i) => (
        <span key={i} className="ring-card" style={{ '--i': i } as React.CSSProperties}>
          <img src={src} alt="" />
        </span>
      ))}
    </div>
  );
}

function Timecode() {
  const [tc, setTc] = useState('00:00:00:00');
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t0 = performance.now(), pad = (n: number) => String(n).padStart(2, '0');
    let raf = 0;
    const tick = () => {
      const f = Math.floor((performance.now() - t0) / 40), s = Math.floor(f / 25);
      setTc(`00:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f % 25)}`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <span className="mono tc">{tc}</span>;
}

const ease = [0.16, 1, 0.3, 1] as const;

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const mx = useMotionValue(0), my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 50, damping: 16 }), smy = useSpring(my, { stiffness: 50, damping: 16 });
  const nameX = useTransform(smx, v => v * -12);
  const meX = useTransform(smx, v => v * 14);
  const glowX = useTransform(smx, v => `${50 + v * 16}%`), glowY = useTransform(smy, v => `${38 + v * 12}%`);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const nameY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '40%']);
  const meScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.12]);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const lines = ['Md Tanvir', 'Ahmed Shuvo'];

  return (
    <section className="hero" id="top" ref={ref} onPointerMove={onMove}>
      <motion.div className="hero-glow" aria-hidden="true" style={{ left: glowX, top: glowY }} />
      <div className="hero-glow2" aria-hidden="true" />

      <motion.div className="hero-name" style={{ y: nameY, x: nameX }}>
        <motion.span className="hi" initial={reduce ? false : { opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5, duration: 0.8 }}>Hi, I am</motion.span>
        <h1 aria-label="Md Tanvir Ahmed Shuvo, motion designer and video editor">
          {lines.map((line, li) => (
            <span className="nl" key={line} aria-hidden="true">
              {line.split('').map((c, i) => (
                <span className="ch" key={i}>
                  <motion.span initial={reduce ? false : { y: '100%' }} animate={{ y: '0%' }} transition={{ duration: 1.1, delay: 0.15 + (li * 9 + i) * 0.03, ease }}>
                    {c === ' ' ? '\u00a0' : c}
                  </motion.span>
                </span>
              ))}
            </span>
          ))}
        </h1>
      </motion.div>

      <motion.div className="hero-me" style={{ x: meX, scale: meScale }}>
        <div className="scene">
          <motion.img src="/me-cut.webp" alt="Portrait of Md Tanvir Ahmed Shuvo" width={760} height={1128}
            initial={reduce ? false : { opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.3, delay: 0.35, ease }} />
          <Ring />
        </div>
      </motion.div>

      <div className="hero-bottom">
        <motion.div className="hero-left" initial={reduce ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.9, ease }}>
          <span className="trusted"><i>✦</i>100% Job Success · 32+ projects · International clients</span>
          <p className="tagline">Motion that makes people stop scrolling</p>
          <div className="hero-btns">
            <a className="btn-pill" href="#contact">Start a project<span className="arr">↗</span></a>
            <a className="btn-text" href="#work" data-cursor="Play">View my work<span>↘</span></a>
          </div>
        </motion.div>

        <motion.aside className="glass" initial={reduce ? false : { opacity: 0, y: 30, rotate: 3 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: 1.05, duration: 0.9, ease }}>
          <div className="stack" aria-hidden="true">
            <span style={{ background: '#00005b', color: '#9999ff' }}>Ae</span>
            <span style={{ background: '#00005b', color: '#9999ff' }}>Pr</span>
            <span style={{ background: '#001e36', color: '#31a8ff' }}>Ps</span>
            <span style={{ background: '#330000', color: '#ff9a00' }}>Ai</span>
            <a href={links.upwork} target="_blank" rel="noopener" aria-label="Hire me on Upwork" className="stack-go">↗</a>
          </div>
          <p>Motion designer &amp; video editor at SkyCommerce, open to freelance work.</p>
          <div className="glass-chips"><span><i className="rec" />REC <Timecode /></span><span>Dhaka · Remote</span></div>
        </motion.aside>
      </div>
    </section>
  );
}
