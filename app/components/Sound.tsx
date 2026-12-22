'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * Soft background music: "Spring Flowers" by Keys of Moon (free with credit, see the footer),
 * played through the Web Audio API so the volume can fade smoothly.
 * Off by default (browsers block sound until the visitor acts). The on/off choice and
 * the volume are remembered; it fades out while one of the site's videos plays with sound.
 */
const KEY = 'ambient-music';
const VKEY = 'ambient-volume';
const SRC = '/audio/spring-flowers.mp3';
const DEF_VOL = 0.45; // slider position: a quiet background
const MAX_GAIN = 0.7; // slider at 100%
const gainOf = (v: number) => MAX_GAIN * v * v; // the ear hears loudness roughly on a curve

type Engine = { ctx: AudioContext; master: GainNode; el: HTMLAudioElement; timer: number };

function start(gain: number): Engine {
  // iPhone: play through the silent switch, like a video would (Safari 17+).
  try { const n = navigator as Navigator & { audioSession?: { type: string } }; if (n.audioSession) n.audioSession.type = 'playback'; } catch {}
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AC();
  ctx.resume().catch(() => {});
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  const el = new Audio(SRC);
  el.loop = true; el.preload = 'auto';
  el.dataset.ambient = '1'; // not one of the site's videos: never ducks itself
  ctx.createMediaElementSource(el).connect(master);
  el.play().catch(() => {});
  master.gain.linearRampToValueAtTime(gain, ctx.currentTime + 3);
  return { ctx, master, el, timer: 0 };
}

function fade(e: Engine, to: number, secs: number) {
  const g = e.master.gain, t = e.ctx.currentTime;
  g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + secs);
}

export default function Sound() {
  const [on, setOn] = useState(false);
  const [hint, setHint] = useState(false);
  const [vol, setVol] = useState(DEF_VOL);
  const [pop, setPop] = useState(false);
  const eng = useRef<Engine | null>(null);
  const ducked = useRef(false);
  const volRef = useRef(DEF_VOL);
  const popT = useRef(0);

  const target = () => (ducked.current ? 0 : gainOf(volRef.current));
  const play = () => {
    if (!eng.current) eng.current = start(target());
    else { eng.current.ctx.resume(); eng.current.el.play().catch(() => {}); fade(eng.current, target(), 2); }
  };
  const stop = () => {
    const e = eng.current; if (!e) return;
    fade(e, 0, 1.2);
    setTimeout(() => { if (eng.current === e && e.master.gain.value < 0.001) { e.el.pause(); e.ctx.suspend(); } }, 1400);
  };
  // Touch screens have no hover: show the volume slider for a few seconds after turning music on.
  const showPop = () => { setPop(true); clearTimeout(popT.current); popT.current = window.setTimeout(() => setPop(false), 6000); };

  const toggle = () => {
    const next = !on;
    setOn(next); setHint(false);
    try { localStorage.setItem(KEY, next ? 'on' : 'off'); } catch {}
    if (next) { play(); showPop(); } else { stop(); setPop(false); }
  };
  const change = (v: number) => {
    setVol(v); volRef.current = v;
    try { localStorage.setItem(VKEY, String(v)); } catch {}
    const e = eng.current; if (e && !ducked.current) fade(e, gainOf(v), 0.15);
    showPop();
  };

  useEffect(() => {
    let pref: string | null = null;
    try {
      pref = localStorage.getItem(KEY);
      const v = parseFloat(localStorage.getItem(VKEY) || '');
      if (v >= 0 && v <= 1) { setVol(v); volRef.current = v; }
    } catch {}
    // A visitor who turned it on before: start again on their first tap, click or key.
    let first: ((ev?: Event) => void) | null = null;
    if (pref === 'on') {
      first = (ev?: Event) => {
        // The music controls handle their own clicks (the button would otherwise switch straight back off).
        if ((ev?.target as Element | null)?.closest?.('.snd-wrap')) { remove(); return; }
        setOn(true); play(); remove();
      };
      const remove = () => ['pointerdown', 'keydown'].forEach(ev => removeEventListener(ev, first!, true));
      ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, first!, true));
    }
    // A short nudge for first-time visitors: once per visit, not again on every page.
    let nudged = !!pref;
    try { nudged = nudged || sessionStorage.getItem('music-hint') === '1'; } catch {}
    const h = nudged ? 0 : window.setTimeout(() => { setHint(true); try { sessionStorage.setItem('music-hint', '1'); } catch {} }, 6000);
    const h2 = nudged ? 0 : window.setTimeout(() => setHint(false), 10500);
    // Make room for the site's own videos when they play with sound.
    const playing = new Set<HTMLMediaElement>();
    const upd = () => {
      const e = eng.current; if (!e) return;
      // Forget videos that stopped or were removed without a pause event (a closed player).
      playing.forEach(v => { if (!v.isConnected || v.paused || v.muted) playing.delete(v); });
      const quiet = playing.size > 0;
      if (quiet === ducked.current) return;
      ducked.current = quiet;
      if (e.ctx.state === 'running') fade(e, target(), quiet ? 0.6 : 2.5);
    };
    const onPlay = (ev: Event) => { const v = ev.target as HTMLMediaElement; if (v instanceof HTMLMediaElement && !v.dataset.ambient && !v.muted) { playing.add(v); upd(); } };
    const onStop = (ev: Event) => { playing.delete(ev.target as HTMLMediaElement); upd(); };
    const onVol = (ev: Event) => { const v = ev.target as HTMLMediaElement; if (v.dataset?.ambient) return; if (v.muted || v.paused) playing.delete(v); else playing.add(v); upd(); };
    document.addEventListener('play', onPlay, true);
    document.addEventListener('pause', onStop, true);
    document.addEventListener('ended', onStop, true);
    document.addEventListener('emptied', onStop, true);
    document.addEventListener('volumechange', onVol, true);
    const prune = window.setInterval(upd, 1000);
    // Quiet while the tab is hidden.
    const vis = () => { const e = eng.current; if (!e) return; if (document.hidden) { e.el.pause(); e.ctx.suspend(); } else if (localStorage.getItem(KEY) === 'on') { e.ctx.resume(); e.el.play().catch(() => {}); } };
    document.addEventListener('visibilitychange', vis);
    return () => {
      if (first) ['pointerdown', 'keydown'].forEach(ev => removeEventListener(ev, first!, true));
      clearTimeout(h); clearTimeout(h2); clearInterval(prune); clearTimeout(popT.current);
      document.removeEventListener('play', onPlay, true);
      document.removeEventListener('pause', onStop, true);
      document.removeEventListener('ended', onStop, true);
      document.removeEventListener('emptied', onStop, true);
      document.removeEventListener('volumechange', onVol, true);
      document.removeEventListener('visibilitychange', vis);
      const e = eng.current; if (e) { e.el.pause(); e.ctx.close(); eng.current = null; }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`snd-wrap${on ? ' on' : ''}${pop ? ' pop' : ''}`}>
      <button type="button" className={`snd${on ? ' on' : ''}${hint ? ' hint' : ''}`} onClick={toggle}
        aria-pressed={on} aria-label={on ? 'Turn background music off' : 'Turn background music on'} title={on ? 'Music on' : 'Music off'}>
        <span className="snd-bars" aria-hidden="true"><i /><i /><i /><i /></span>
        {hint && <span className="snd-tip" aria-hidden="true">Music?</span>}
      </button>
      {on && (
        <div className="snd-pop">
          <span className="snd-k mono" aria-hidden="true">Vol</span>
          <input type="range" min={0} max={100} step={1} value={Math.round(vol * 100)} aria-label="Music volume"
            onChange={e => change(Number(e.target.value) / 100)} style={{ '--v': `${Math.round(vol * 100)}%` } as React.CSSProperties} />
        </div>
      )}
    </div>
  );
}
