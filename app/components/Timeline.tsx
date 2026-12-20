'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import Label from './Label';

/* An After Effects style comp the visitor scrubs by scrolling: a playhead runs over keyframes
   and the little composition above plays to match. With reduced motion it shows the last frame. */

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const local = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const backOut = (t: number) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const out = (t: number) => 1 - (1 - t) ** 3;

const FPS = 25, SECONDS = 10;
const layers = [
  { name: 'Shape', color: '#e8112d', keys: [0.04, 0.2, 0.56, 0.74] },
  { name: 'Title', color: '#ffffff', keys: [0.2, 0.42] },
  { name: 'Subtitle', color: '#a3a3ab', keys: [0.42, 0.55] },
  { name: 'Name', color: '#ffffff', keys: [0.7, 0.86] },
  { name: 'Camera', color: '#6b6b74', keys: [0, 1] },
];
const word = 'MOTION'.split('');

function Key({ p, at }: { p: MotionValue<number>; at: number }) {
  const on = useTransform(p, v => (v >= at - 0.002 ? 1 : 0));
  const fill = useTransform(on, v => (v ? '#e8112d' : '#2a2a30'));
  const scale = useTransform(p, v => (Math.abs(v - at) < 0.012 ? 1.5 : 1));
  return <motion.i className="kf-key" style={{ left: `${at * 100}%`, background: fill, scale }} />;
}

function Letter({ p, ch, i }: { p: MotionValue<number>; ch: string; i: number }) {
  const a = 0.2 + i * 0.025;
  const y = useTransform(p, v => `${(1 - out(local(v, a, a + 0.1))) * 110}%`);
  return <span className="kf-mask"><motion.span style={{ y }}>{ch}</motion.span></span>;
}

export default function Timeline() {
  const ref = useRef<HTMLElement>(null);
  // Switch to the still version after the page starts, so the first render matches the server's.
  const prefersStill = useReducedMotion();
  const [reduce, setReduce] = useState(false);
  useEffect(() => setReduce(!!prefersStill), [prefersStill]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const still = useMotionValue(1);
  const p = reduce ? still : scrollYProgress;

  // Composition
  const shapeScale = useTransform(p, v => backOut(local(v, 0.04, 0.2)) * (1 - 0.8 * inOut(local(v, 0.56, 0.74))));
  const shapeX = useTransform(p, v => `${-inOut(local(v, 0.56, 0.74)) * 104}%`);
  const shapeY = useTransform(p, v => `${-inOut(local(v, 0.56, 0.74)) * 44}%`);
  const ringRot = useTransform(p, v => v * 540);
  const track = useTransform(p, v => `${0.02 + inOut(local(v, 0.56, 0.74)) * 0.12}em`);
  const subO = useTransform(p, v => out(local(v, 0.42, 0.55)));
  const subY = useTransform(p, v => `${(1 - out(local(v, 0.42, 0.55))) * 60}%`);
  const nameX = useTransform(p, v => `${(1 - out(local(v, 0.7, 0.86))) * -40}px`);
  const nameO = useTransform(p, v => local(v, 0.7, 0.82));
  const cam = useTransform(p, v => 1.12 - 0.12 * inOut(v));

  // Timeline UI
  const head = useTransform(p, v => `${v * 100}%`);
  const tc = useTransform(p, v => {
    const f = Math.round(v * FPS * SECONDS), s = Math.floor(f / FPS), fr = f % FPS;
    return `00:00:${String(s).padStart(2, '0')}:${String(fr).padStart(2, '0')}`;
  });
  const frame = useTransform(p, v => String(Math.round(v * FPS * SECONDS)).padStart(3, '0'));

  // Graph editor: the Shape layer's scale curve, with a dot that rides it
  const gx = useTransform(p, v => 8 + local(v, 0.04, 0.2) * 144);
  const gy = useTransform(p, v => 72 - backOut(local(v, 0.04, 0.2)) * 52);
  const curve = Array.from({ length: 41 }, (_, i) => { const t = i / 40; return `${(8 + t * 144).toFixed(1)},${(72 - backOut(t) * 52).toFixed(1)}`; }).join(' ');

  return (
    <section ref={ref} className={`kf${reduce ? ' kf-still' : ''}`} id="motion" aria-labelledby="kf-h">
      <div className="kf-stick">
        <div className="kf-head">
          <Label>Motion</Label>
          <h2 id="kf-h">Every frame <em>has a curve</em></h2>
          <p className="kf-hint" aria-hidden="true">{reduce ? 'Final frame' : 'Scroll to scrub the timeline'}</p>
        </div>

        <div className="kf-app" aria-hidden="true">
          <div className="kf-bar">
            <span className="kf-dots"><i /><i /><i /></span>
            <span className="kf-file">portfolio_promo.aep</span>
            <motion.span className="kf-tc">{tc}</motion.span>
          </div>

          <div className="kf-main">
            <div className="kf-viewer">
              <motion.div className="kf-comp" style={{ scale: cam }}>
                <span className="kf-safe" />
                <motion.span className="kf-shape" style={{ scale: shapeScale, x: shapeX, y: shapeY }}>
                  <motion.span className="kf-ring" style={{ rotate: ringRot }} />
                </motion.span>
                <motion.div className="kf-title" style={{ letterSpacing: track, paddingLeft: track }}>
                  {word.map((ch, i) => <Letter key={i} p={p} ch={ch} i={i} />)}
                </motion.div>
                <span className="kf-sub-mask"><motion.span className="kf-sub" style={{ opacity: subO, y: subY }}>Every frame has a reason</motion.span></span>
                <motion.span className="kf-name" style={{ opacity: nameO, x: nameX }}>Md Tanvir Ahmed Shuvo <b>· Motion Designer</b></motion.span>
              </motion.div>
              <span className="kf-res">1920 × 1080 · 25 fps · Frame <motion.b>{frame}</motion.b></span>
            </div>

            <div className="kf-graph">
              <span className="kf-graph-t">Graph editor · Shape · Scale</span>
              <svg viewBox="0 0 160 84">
                <path d="M8 20H152M8 72H152" stroke="#ffffff14" />
                <polyline points={curve} fill="none" stroke="#e8112d" strokeWidth="2" />
                <motion.circle r="4" fill="#fff" cx={gx} cy={gy} />
              </svg>
              <span className="kf-graph-t">Ease out · overshoot</span>
            </div>
          </div>

          <div className="kf-layers">
            <div className="kf-ruler">
              <span />
              <div className="kf-ticks">{Array.from({ length: SECONDS + 1 }, (_, s) => <i key={s} style={{ left: `${(s / SECONDS) * 100}%` }}>{s}s</i>)}</div>
            </div>
            {layers.map((l, i) => (
              <div className="kf-row" key={l.name}>
                <span className="kf-lname"><i style={{ background: l.color }} />{i + 1} {l.name}</span>
                <div className="kf-track">
                  <span className="kf-span" style={{ left: `${l.keys[0] * 100}%`, width: `${(l.keys[l.keys.length - 1] - l.keys[0]) * 100}%`, background: l.color }} />
                  {l.keys.map(k => <Key key={k} p={p} at={k} />)}
                </div>
              </div>
            ))}
            <div className="kf-playwrap"><motion.span className="kf-play" style={{ left: head }} /></div>
          </div>
        </div>
      </div>
    </section>
  );
}
