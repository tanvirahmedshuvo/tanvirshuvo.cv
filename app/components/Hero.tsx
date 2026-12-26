'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { clickToEdit, links, redDot, showreel, whoAmI } from '../data';
import { Player } from './Work';
import LocalTime from './LocalTime';

/** A band of work thumbnails orbiting the portrait. */
/** Shooting stars: [top %, left %, angle, cycle seconds, delay seconds, tail length px]. */
const stars: [number, number, number, number, number, number][] = [
  [4, 78, -38, 7, 0.8, 170], [12, 96, -34, 9, 3.4, 130], [2, 52, -42, 11, 5.6, 200],
  [20, 88, -30, 8, 7.2, 120], [8, 66, -36, 13, 9.5, 150], [30, 100, -40, 10, 1.9, 110],
];

/** Simple line icons (24x24, stroke only) for the ring tags. */
const ic: Record<string, React.ReactNode> = {
  bulb: <><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></>,
  cut: <><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M8.1 8.1 20 20M8.1 15.9 20 4" /></>,
  ad: <><path d="M3 10v4h3l6 4V6L6 10H3z" /><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12" /></>,
  ui: <><rect x="3" y="4" width="18" height="14" rx="2" /><path d="M3 8h18" /><path d="m12 12 5 5-2 .5-1 2z" /></>,
  type: <><path d="M5 6V4h14v2M12 4v16M9 20h6" /></>,
  grade: <><circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" /></>,
  wave: <><path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 7v10M21 12h0" /></>,
  logo: <><path d="M12 2 4 7v10l8 5 8-5V7z" /><path d="m12 8 4 2.5v3L12 16l-4-2.5v-3z" /></>,
  bolt: <><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></>,
  loop: <><path d="M17 2l3 3-3 3" /><path d="M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3" /><path d="M20 13v2a4 4 0 0 1-4 4H4" /></>,
  rocket: <><path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2" /><path d="M9 15l-3-3c2-6 7-9 15-9 0 8-3 13-9 15z" /><circle cx="15" cy="9" r="1.5" /></>,
  hook: <><path d="M12 2v10a5 5 0 1 1-5-5" /><path d="M10 7 7 7 7 10" /></>,
  heart: <><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></>,
  phone: <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /><path d="m10.5 8.5 4 2.5-4 2.5z" /></>,
};

/** What a motion designer and video editor does, one short line per tag. */
const lines14: [string, string][] = [
  ['Start with an idea', 'bulb'], ['Cut stories that flow', 'cut'], ['Ads that stop the scroll', 'ad'], ['Animate every interface', 'ui'],
  ['Make words move', 'type'], ['Grade every frame', 'grade'], ['Sync sound to motion', 'wave'], ['Animate your logo', 'logo'],
  ['Explain it in seconds', 'bolt'], ['Reels that get replayed', 'loop'], ['Launch products in motion', 'rocket'], ['Hook in 3 seconds', 'hook'],
  ['Cut to the beat', 'heart'], ['Design for the feed', 'phone'],
];

/** The orbiting ring of glass tags around the portrait. Each tag has a front and a back, so its text always reads the right way. */
function Ring() {
  return (
    <div className="ring" aria-hidden="true">
      {lines14.map(([line, icon], i) => {
        const face = (
          <>
            <svg className="rs-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{ic[icon]}</svg>
            <span className="rs-name">{line}</span>
          </>
        );
        return (
          <span key={line} className={`ring-card rs rs-${i % 3}`} style={{ '--i': i } as React.CSSProperties}>
            <span className="rs-face">{face}</span>
            <span className="rs-face rs-back">{face}</span>
          </span>
        );
      })}
    </div>
  );
}

/** Runs at 25 frames a second while it is on screen. Writes the text directly, so React does not re-render each frame. */
function Timecode() {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const box = el.current;
    if (!box || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t0 = performance.now(), pad = (n: number) => String(n).padStart(2, '0');
    let timer: ReturnType<typeof setInterval> | undefined;
    const tick = () => {
      const f = Math.floor((performance.now() - t0) / 40), s = Math.floor(f / 25);
      box.firstChild!.nodeValue = `00:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f % 25)}`;
    };
    const io = new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) timer = setInterval(tick, 40); });
    io.observe(box);
    return () => { clearInterval(timer); io.disconnect(); };
  }, []);
  return <span className="mono tc" ref={el}>00:00:00:00</span>;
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
  // "Watch reel" plays the red dot intro, the 3D promo and the "Who am I?" clip (all vertical), then the showreel (16:9, or the 9:16 cut on phones).
  const [reel, setReel] = useState<false | 'h' | 'v'>(false);
  const [part, setPart] = useState(0);
  const reelItems = [reel === 'v' ? { ...redDot, src: redDot.srcV } : redDot, reel === 'v' ? { ...clickToEdit, src: clickToEdit.srcV } : clickToEdit, whoAmI, reel === 'v' ? { ...showreel, src: showreel.srcV, poster: showreel.posterV } : showreel];
  const openReel = () => { setPart(0); setReel(matchMedia('(max-width: 760px) and (orientation: portrait)').matches ? 'v' : 'h'); };

  return (
    <section className="hero" id="top" ref={ref} onPointerMove={onMove}>
      <motion.div className="hero-glow" aria-hidden="true" style={{ left: glowX, top: glowY }} />
      <div className="hero-glow2" aria-hidden="true" />
      <div className="sky" aria-hidden="true">
        {stars.map(([top, left, angle, dur, delay, len], i) => (
          <span key={i} className={`shoot${i === 2 ? ' red' : ''}`}
            style={{ top: `${top}%`, left: `${left}%`, '--a': `${angle}deg`, '--dur': `${dur}s`, '--delay': `${delay}s`, '--len': `${len}px` } as React.CSSProperties} />
        ))}
      </div>

      <motion.div className="hero-name" style={{ y: nameY, x: nameX }}>
        <div className="hn-lock">
        <span className="hi in-fade" style={{ '--d': '0.3s' } as React.CSSProperties}><i aria-hidden="true" />Hi, I am</span>
        <h1 aria-label="Md Tanvir Ahmed Shuvo, motion designer and video editor">
          {lines.map((line, li) => (
            <span className="nl" key={line} aria-hidden="true">
              {line.split('').map((c, i) => (
                <span className={li === 0 && i < 3 ? 'ch pre' : 'ch'} key={i}>
                  <span className="in-rise" style={{ '--d': `${0.05 + (li * 9 + i) * 0.025}s` } as React.CSSProperties}>
                    {c === ' ' ? '\u00a0' : c}
                  </span>
                </span>
              ))}
              {li < lines.length - 1 && <span className="nl-gap"> </span>}
            </span>
          ))}
        </h1>
        </div>
      </motion.div>

      <motion.div className="hero-me" style={{ x: meX, scale: meScale }}>
        <div className="scene">
          <img className="in-up" src="/me-blazer-v2.webp" srcSet="/me-blazer-v2-640.webp 640w, /me-blazer-v2-1000.webp 1000w, /me-blazer-v2.webp 1600w" sizes="(max-width: 760px) 82vw, 800px" alt="Portrait of Md Tanvir Ahmed Shuvo in a navy blazer" width={1600} height={1629}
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
            <button type="button" className="btn-reel" onClick={openReel} data-cursor="Play">
              <span className="btn-reel-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /></svg></span>
              Watch reel<span className="btn-reel-t">1:48</span>
            </button>
            <a className="btn-text" href="#work" data-cursor="Play">View my work<span>↘</span></a>
          </div>
        </div>

        <aside className="glass in-up" style={{ '--d': '0.55s' } as React.CSSProperties}>
          <div className="stack">
            <span aria-hidden="true" style={{ background: '#00005b', color: '#9999ff' }}>Ae</span>
            <span aria-hidden="true" style={{ background: '#00005b', color: '#9999ff' }}>Pr</span>
            <span aria-hidden="true" style={{ background: '#001e36', color: '#31a8ff' }}>Ps</span>
            <span aria-hidden="true" style={{ background: '#330000', color: '#ff9a00' }}>Ai</span>
            <a href={links.upwork} target="_blank" rel="noopener" aria-label="Hire me on Upwork" className="stack-go">↗</a>
          </div>
          <p>Motion designer &amp; video editor at SkyCommerce, available for freelance projects.</p>
          <div className="glass-chips"><span><i className="rec" />REC <Timecode /></span><span className="gc-place">Dhaka · Remote</span><LocalTime className="gc-clock" /></div>
        </aside>
      </div>
      <AnimatePresence>{reel && <Player key="reel" vertical={part < reelItems.length - 1 || reel === 'v'} item={reelItems[part]} onClose={() => setReel(false)}
        onEnded={() => { if (part < reelItems.length - 1) setPart(part + 1); }}
        nav={{ pos: part + 1, total: reelItems.length, prev: () => setPart(Math.max(0, part - 1)), next: () => setPart(Math.min(reelItems.length - 1, part + 1)), more: false, ends: true }} />}</AnimatePresence>
    </section>
  );
}
