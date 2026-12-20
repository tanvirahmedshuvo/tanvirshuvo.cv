'use client';
import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform, type AnimationPlaybackControls, type MotionValue } from 'motion/react';
import Label from './Label';

/* A working copy of the After Effects workspace that plays on its own in a loop:
   the time indicator runs over keyframes, property values update live and the comp plays to match.
   With reduced motion it shows the last frame. */

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const local = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const backOut = (t: number) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const out = (t: number) => 1 - (1 - t) ** 3;
const f1 = (n: number) => n.toFixed(1);

// The first 20% of the scroll plays the site's 3-2-1 film leader; the rest of the animation runs after it.
const LEAD = 0.2;
const r = (v: number) => clamp((v - LEAD) / (1 - LEAD));
const at = (k: number) => LEAD + k * (1 - LEAD);
const digit = (v: number) => 3 - Math.min(2, Math.floor(local(v, 0, LEAD * 0.9) * 3 - 1e-9));
const sweepDeg = (v: number) => ((local(v, 0, LEAD * 0.9) * 3) % 1) * 360;

const FPS = 25, SECONDS = 10;
const word = 'MOTION'.split('');

// The animation, as functions of the playhead (0 to 1). The comp and the timeline values both read these.
const A = {
  scale: (v: number) => backOut(local(r(v), 0.04, 0.2)) * (1 - 0.8 * inOut(local(r(v), 0.56, 0.74))),
  move: (v: number) => inOut(local(r(v), 0.56, 0.74)),
  rot: (v: number) => r(v) * 540,
  track: (v: number) => inOut(local(r(v), 0.56, 0.74)),
  sub: (v: number) => out(local(r(v), 0.42, 0.55)),
  name: (v: number) => out(local(r(v), 0.7, 0.86)),
  cam: (v: number) => 1.12 - 0.12 * inOut(r(v)),
};

type Row = { kind: 'layer' | 'prop'; label?: string; icon?: 'shape' | 'text' | 'cam' | 'lead'; n?: number; name: string; value?: (v: number) => string; keys?: number[]; bar?: [number, number]; sub?: boolean };
const rows: Row[] = [
  { kind: 'layer', label: '#a3a3ab', icon: 'lead', n: 0, name: 'Film leader 3-2-1', bar: [0, LEAD], keys: [0, LEAD * 0.3, LEAD * 0.6, LEAD], value: v => (v < LEAD ? String(digit(v)) : 'Cut') },
  { kind: 'layer', label: '#e8112d', icon: 'shape', n: 1, name: 'Shape Layer 1', bar: [0, 1] },
  { kind: 'prop', name: 'Scale', value: v => { const s = f1(A.scale(v) * 100); return `${s},${s}%`; }, keys: [0.04, 0.2, 0.56, 0.74] },
  { kind: 'prop', name: 'Position', value: v => `${f1(960 - 679 * A.move(v))},${f1(540 - 287 * A.move(v))}`, keys: [0.56, 0.74], sub: true },
  { kind: 'prop', name: 'Rotation', value: v => { const d = A.rot(v); return `${Math.floor(d / 360)}x +${f1(d % 360)}°`; }, keys: [0, 1], sub: true },
  { kind: 'layer', label: '#ffffff', icon: 'text', n: 2, name: 'MOTION', bar: [0.18, 1] },
  { kind: 'prop', name: 'Tracking', value: v => f1(A.track(v) * 120), keys: [0.2, 0.42, 0.56, 0.74], sub: true },
  { kind: 'layer', label: '#a3a3ab', icon: 'text', n: 3, name: 'Every frame has a reason', bar: [0.4, 1], keys: [0.42, 0.55], value: v => `${Math.round(A.sub(v) * 100)}%` },
  { kind: 'layer', label: '#ffffff', icon: 'text', n: 4, name: 'Md Tanvir Ahmed Shuvo', bar: [0.68, 1], keys: [0.7, 0.86], value: v => `${Math.round(A.name(v) * 100)}%` },
  { kind: 'layer', label: '#6b6b74', icon: 'cam', n: 5, name: 'Camera 1', bar: [0, 1], keys: [0, 1], value: v => `${f1(A.cam(v) * 100)}%`, sub: true },
];

const ico = {
  shape: <path d="M3 3h4v4H3zM9 9a2 2 0 1 0 0-.01" />,
  text: <path d="M3 3h8M7 3v8" />,
  cam: <path d="M2 4h7v6H2zM9 6l3-2v6l-3-2" />,
  lead: <path d="M7 1.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM7 1.5v11M1.5 7h11" />,
};

const tools = [
  'M4 2l8 6-4 1 2 4-2 1-2-4-3 3z', // selection
  'M5 8V3.5a1 1 0 0 1 2 0V7m0-1V2.5a1 1 0 0 1 2 0V7m0-1V3.5a1 1 0 0 1 2 0V9c0 3-2 5-4.5 5S4 12 3 10L2 8a1 1 0 0 1 2-.5z', // hand
  'M7 2a5 5 0 1 0 0 10A5 5 0 0 0 7 2zm3.5 8.5L14 14M5 7h4M7 5v4', // zoom
  'M12 7a5 5 0 1 1-2-4m2-1v3H9', // rotate
  'M2 5h8v6H2zM10 7l4-2v6l-4-2', // camera
  'M8 2l5 5-3 3-2 4-6-6 4-2zM3 13l3-3', // pen
  'M3 3h10M8 3v10M6 13h4', // type
  'M3 3h10v10H3z', // rectangle
  'M3 13c2 0 3-1 3-3l6-6 1 1-6 6c-1 1-2 2-4 2z', // brush
  'M8 2v4M8 10v4M2 8h4M10 8h4', // anchor
];

const pos = (row: Row, k: number) => (row.icon === 'lead' ? k : at(k));

function Key({ p, at }: { p: MotionValue<number>; at: number }) {
  const bg = useTransform(p, v => (v >= at - 0.002 ? '#e8112d' : '#2a2a30'));
  const scale = useTransform(p, v => (Math.abs(v - at) < 0.012 ? 1.5 : 1));
  return <motion.i className="kf-key" style={{ left: `${at * 100}%`, background: bg, scale }} />;
}

function Value({ p, fn }: { p: MotionValue<number>; fn: (v: number) => string }) {
  const t = useTransform(p, fn);
  return <motion.span className="kf-val">{t}</motion.span>;
}

function Letter({ p, ch, i }: { p: MotionValue<number>; ch: string; i: number }) {
  const a = 0.2 + i * 0.025;
  const y = useTransform(p, v => `${(1 - out(local(r(v), a, a + 0.1))) * 110}%`);
  return <span className="kf-mask"><motion.span style={{ y }}>{ch}</motion.span></span>;
}

export default function Timeline() {
  const ref = useRef<HTMLElement>(null);
  // Switch to the still version after the page starts, so the first render matches the server's.
  const prefersStill = useReducedMotion();
  const [reduce, setReduce] = useState(false);
  useEffect(() => setReduce(!!prefersStill), [prefersStill]);
  // The comp plays on its own and loops, like a RAM preview. It only runs while the section is on screen.
  const p = useMotionValue(0);
  const inView = useInView(ref, { margin: '0px 0px -15% 0px' });
  const loop = useRef<AnimationPlaybackControls | null>(null);
  useEffect(() => {
    if (reduce) { p.set(1); return; }
    const c = animate(p, [0, 1], { duration: SECONDS, ease: 'linear', repeat: Infinity, repeatDelay: 1.5 });
    c.pause();
    loop.current = c;
    return () => { c.stop(); loop.current = null; };
  }, [reduce, p]);
  useEffect(() => {
    const c = loop.current;
    if (!c) return;
    if (inView) c.play(); else c.pause();
  }, [inView, reduce]);

  // Composition
  const shapeScale = useTransform(p, A.scale);
  const shapeX = useTransform(p, v => `${-A.move(v) * 104}%`);
  const shapeY = useTransform(p, v => `${-A.move(v) * 44}%`);
  const ringRot = useTransform(p, A.rot);
  const track = useTransform(p, v => `${0.02 + A.track(v) * 0.12}em`);
  const subO = useTransform(p, A.sub);
  const subY = useTransform(p, v => `${(1 - A.sub(v)) * 60}%`);
  const nameX = useTransform(p, v => `${(1 - A.name(v)) * -40}px`);
  const nameO = useTransform(p, v => local(r(v), 0.7, 0.82));

  // Film leader
  const leadO = useTransform(p, v => 1 - local(v, LEAD * 0.9, LEAD));
  const leadN = useTransform(p, v => String(digit(v)));
  const sweep = useTransform(p, v => `conic-gradient(#e8112d ${sweepDeg(v)}deg, transparent ${sweepDeg(v)}deg)`);
  const cam = useTransform(p, A.cam);

  // Timeline UI
  const head = useTransform(p, v => `${v * 100}%`);
  const frames = (v: number) => Math.round(v * FPS * SECONDS);
  const tc = useTransform(p, v => { const f = frames(v), s = Math.floor(f / FPS); return `0:00:${String(s).padStart(2, '0')}:${String(f % FPS).padStart(2, '0')}`; });
  const fr = useTransform(p, v => `${String(frames(v)).padStart(5, '0')} (25.00 fps)`);

  // Graph editor: the Shape layer's scale curve, with a dot that rides it
  const gx = useTransform(p, v => 8 + local(r(v), 0.04, 0.2) * 144);
  const gy = useTransform(p, v => 72 - backOut(local(r(v), 0.04, 0.2)) * 52);
  const curve = Array.from({ length: 41 }, (_, i) => { const t = i / 40; return `${(8 + t * 144).toFixed(1)},${(72 - backOut(t) * 52).toFixed(1)}`; }).join(' ');
  const infoX = useTransform(p, v => f1(960 - 679 * A.move(v)));
  const infoY = useTransform(p, v => f1(540 - 287 * A.move(v)));

  return (
    <section ref={ref} className={`kf${reduce ? ' kf-still' : ''}`} id="motion" aria-labelledby="kf-h">
      <div className="kf-stick">
        <div className="kf-head">
          <Label>Motion</Label>
          <h2 id="kf-h">Every frame <em>has a curve</em></h2>
          <p className="kf-hint" aria-hidden="true">{reduce ? 'Final frame' : 'Live preview · looping'}</p>
        </div>

        <div className="kf-app" aria-hidden="true">
          <div className="kf-menu">
            {['File', 'Edit', 'Composition', 'Layer', 'Effect', 'Animation', 'View', 'Window', 'Help'].map(m => <span key={m}>{m}</span>)}
            <span className="kf-menu-file">portfolio_promo.aep</span>
          </div>

          <div className="kf-tools">
            <span className="kf-tool-set">
              {tools.map((d, i) => <svg key={i} className={i === 0 ? 'on' : undefined} viewBox="0 0 16 16"><path d={d} /></svg>)}
            </span>
            <span className="kf-ws"><b>Default</b><span>Review</span><span>Learn</span><span>Standard</span></span>
          </div>

          <div className="kf-main">
            <div className="kf-panel kf-project">
              <div className="kf-tab"><b>Project</b><span>Effect Controls</span></div>
              <ul>
                <li className="on"><i className="kf-ic comp" />portfolio_promo</li>
                <li><i className="kf-ic folder" />Footage</li>
                <li><i className="kf-ic file" />logo.ai</li>
                <li><i className="kf-ic file" />music.wav</li>
                <li><i className="kf-ic folder" />Solids</li>
              </ul>
              <span className="kf-proj-meta">1920 × 1080 (1.00)<br />Δ 0:00:10:00, 25.00 fps</span>
            </div>

            <div className="kf-panel kf-viewer-wrap">
              <div className="kf-tab"><b>Composition <u>portfolio_promo</u></b><span>Layer (none)</span></div>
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
                  <motion.div className="kf-leader" style={{ opacity: leadO }}>
                    <span className="kf-ld">
                      <motion.span className="kf-ld-sweep" style={{ background: sweep }} />
                      <span className="kf-ld-cross" /><span className="kf-ld-ring" /><span className="kf-ld-ring r2" />
                      <motion.b>{leadN}</motion.b>
                    </span>
                    <span className="kf-ld-cap">Tanvir Shuvo · Reel 2026</span>
                  </motion.div>
                </motion.div>
              </div>
              <div className="kf-vbar">
                <span className="kf-chip">(50%) ▾</span>
                <span className="kf-chip kf-blue"><motion.span>{tc}</motion.span></span>
                <span className="kf-chip">Full ▾</span>
                <span className="kf-chip kf-hide-s">Active Camera ▾</span>
                <span className="kf-chip kf-hide-s">1 View ▾</span>
              </div>
            </div>

            <div className="kf-panel kf-side">
              <div className="kf-tab"><b>Info</b><span>Preview</span></div>
              <div className="kf-info">
                <span>Shape Layer 1</span>
                <span>X <motion.b>{infoX}</motion.b></span>
                <span>Y <motion.b>{infoY}</motion.b></span>
              </div>
              <div className="kf-preview">
                {['M3 2v12M13 2 5 8l8 6z', 'M12 3 6 8l6 5zM6 3v10', 'M4 2l10 6-10 6z', 'M4 3l6 5-6 5zM10 3v10', 'M13 2v12M3 2l8 6-8 6z'].map((d, i) => <svg key={i} viewBox="0 0 16 16" className={i === 2 ? 'on' : undefined}><path d={d} /></svg>)}
              </div>
              <div className="kf-tab kf-tab-mid"><b>Graph Editor</b></div>
              <div className="kf-graph">
                <svg viewBox="0 0 160 84">
                  <path d="M8 20H152M8 46H152M8 72H152" stroke="#ffffff12" />
                  <polyline points={curve} fill="none" stroke="#e8112d" strokeWidth="2" />
                  <rect x="4" y="68" width="8" height="8" fill="#e8112d" transform="rotate(45 8 72)" />
                  <rect x="148" y="16" width="8" height="8" fill="#e8112d" transform="rotate(45 152 20)" />
                  <motion.circle r="4" fill="#fff" cx={gx} cy={gy} />
                </svg>
                <span>Scale · Easy Ease Out, overshoot</span>
              </div>
            </div>
          </div>

          <div className="kf-tl">
            <div className="kf-tl-head">
              <div className="kf-tab"><span className="kf-x">×</span><b>portfolio_promo</b><span>≡</span></div>
              <div className="kf-tc-box">
                <motion.span className="kf-tc">{tc}</motion.span>
                <motion.span className="kf-fr">{fr}</motion.span>
              </div>
            </div>

            <div className="kf-grid">
              <div className="kf-cols">
                <span className="kf-sw"><i className="eye" /><i className="spk" /><i className="lock" /></span>
                <span className="kf-c-n">#</span><span className="kf-c-name">Layer Name</span><span className="kf-c-val">Parent &amp; Link</span>
              </div>
              <div className="kf-ruler">
                <span className="kf-work" />
                {Array.from({ length: SECONDS + 1 }, (_, s) => <i key={s} style={{ left: `${(s / SECONDS) * 100}%` }}>{String(s).padStart(2, '0')}s</i>)}
              </div>

              {rows.map((r, i) => (
                <div className={`kf-row ${r.kind}${r.sub ? ' kf-sub-row' : ''}`} key={i}>
                  <div className="kf-left">
                    {r.kind === 'layer' ? (
                      <>
                        <span className="kf-sw"><i className="eye" /><i /><i /></span>
                        <span className="kf-lbl" style={{ background: r.label }} />
                        <span className="kf-c-n">{r.n! + 1}</span>
                        <span className="kf-c-name"><span className={`kf-twirl${r.keys ? '' : ' open'}`} /><svg className="kf-licon" viewBox="0 0 14 14">{ico[r.icon!]}</svg>{r.name}</span>
                        <span className="kf-c-val">{r.value ? <Value p={p} fn={r.value} /> : <span className="kf-none">None ▾</span>}</span>
                      </>
                    ) : (
                      <>
                        <span className="kf-sw" />
                        <span className="kf-c-name kf-prop-name"><span className="kf-nav">◀◆▶</span><i className="kf-watch" />{r.name}</span>
                        <span className="kf-c-val"><Value p={p} fn={r.value!} /></span>
                      </>
                    )}
                  </div>
                  <div className="kf-track">
                    {r.bar && <span className="kf-bar" style={{ left: `${pos(r, r.bar[0]) * 100}%`, width: `${(pos(r, r.bar[1]) - pos(r, r.bar[0])) * 100}%`, background: r.label }} />}
                    {r.keys?.map(k => <Key key={k} p={p} at={pos(r, k)} />)}
                  </div>
                </div>
              ))}
              <div className="kf-cti-wrap"><motion.span className="kf-cti" style={{ left: head }} /></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
