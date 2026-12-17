'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { links } from '../data';

/** A band of work thumbnails orbiting the portrait. */
const skills: [string, string][] = [
  ['Motion Graphics', '✦'], ['Video Editing', '▶'], ['Video Ads', '◉'], ['UI Animation', '▢'],
  ['Kinetic Typography', 'Aa'], ['Color Grading', '◐'], ['Sound Design', '♪'], ['2D Animation', '◆'],
  ['Logo Animation', '✳'], ['Explainer Videos', '?'], ['Short-form Reels', '▮'], ['Product Promos', '★'],
  ['SaaS Launch Videos', '⌘'], ['YouTube Editing', '►'],
];

/** The orbiting ring of skill tags around the portrait. Each tag has a front and a back, so its text always reads the right way. */
function Ring() {
  return (
    <div className="ring" aria-hidden="true">
      {skills.map(([name, glyph], i) => {
        const face = (
          <>
            <span className="rs-top mono"><b>{glyph}</b>{String(i + 1).padStart(2, '0')}</span>
            <span className="rs-name">{name}</span>
          </>
        );
        return (
          <span key={name} className={`ring-card rs rs-${i % 3}`} style={{ '--i': i } as React.CSSProperties}>
            <span className="rs-face">{face}</span>
            <span className="rs-face rs-back">{face}</span>
          </span>
        );
      })}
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
        <span className="hi in-fade" style={{ '--d': '0.3s' } as React.CSSProperties}>Hi, I am</span>
        <h1 aria-label="Md Tanvir Ahmed Shuvo, motion designer and video editor">
          {lines.map((line, li) => (
            <span className="nl" key={line} aria-hidden="true">
              {line.split('').map((c, i) => (
                <span className="ch" key={i}>
                  <span className="in-rise" style={{ '--d': `${0.05 + (li * 9 + i) * 0.025}s` } as React.CSSProperties}>
                    {c === ' ' ? '\u00a0' : c}
                  </span>
                </span>
              ))}
              {li < lines.length - 1 && <span className="nl-gap"> </span>}
            </span>
          ))}
        </h1>
      </motion.div>

      <motion.div className="hero-me" style={{ x: meX, scale: meScale }}>
        <div className="scene">
          <img className="in-up" src="/me-blazer.webp" alt="Portrait of Md Tanvir Ahmed Shuvo in a navy blazer" width={1600} height={1629}
            fetchPriority="high" style={{ '--d': '0.15s' } as React.CSSProperties} />
          <Ring />
        </div>
      </motion.div>

      <div className="hero-bottom">
        <div className="hero-left in-up" style={{ '--d': '0.45s' } as React.CSSProperties}>
          <span className="trusted"><i>✦</i>100% Job Success · 32+ projects · International clients</span>
          <p className="tagline">Motion that grabs attention.<br />Edits that keep it.</p>
          <div className="hero-btns">
            <a className="btn-pill" href="#contact">Start a project<span className="arr">↗</span></a>
            <a className="btn-text" href="#work" data-cursor="Play">View my work<span>↘</span></a>
          </div>
        </div>

        <aside className="glass in-up" style={{ '--d': '0.55s' } as React.CSSProperties}>
          <div className="stack" aria-hidden="true">
            <span style={{ background: '#00005b', color: '#9999ff' }}>Ae</span>
            <span style={{ background: '#00005b', color: '#9999ff' }}>Pr</span>
            <span style={{ background: '#001e36', color: '#31a8ff' }}>Ps</span>
            <span style={{ background: '#330000', color: '#ff9a00' }}>Ai</span>
            <a href={links.upwork} target="_blank" rel="noopener" aria-label="Hire me on Upwork" className="stack-go">↗</a>
          </div>
          <p>Motion designer &amp; video editor at SkyCommerce, open to freelance work.</p>
          <div className="glass-chips"><span><i className="rec" />REC <Timecode /></span><span>Dhaka · Remote</span></div>
        </aside>
      </div>
    </section>
  );
}
