'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * Very soft ambient background music, made in the browser with the Web Audio API:
 * no audio file to download and no licensing. Slow warm chords and, now and then,
 * one gentle low note, through a long reverb. No bright high notes.
 * Off by default (browsers block sound until the visitor acts). The on/off choice and
 * the volume are remembered; it fades out while one of the site's videos plays with sound.
 */
const KEY = 'ambient-music';
const VKEY = 'ambient-volume';
const DEF_VOL = 0.45; // slider position: about -46 dB RMS, a quiet background
const MAX_GAIN = 0.5; // slider at 100%: about -33 dB RMS
const gainOf = (v: number) => MAX_GAIN * v * v; // the ear hears loudness roughly on a curve
const BAR = 12; // seconds per chord
const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
// Cmaj7 - Am7 - Fmaj7 - Gsus, in the middle register.
const CHORDS = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 60, 62, 67]];
const NOTES = [60, 62, 64, 67, 69, 72]; // C major pentatonic, the odd soft note

type Engine = { ctx: AudioContext; master: GainNode; timer: number; next: number; bar: number };

function impulse(ctx: AudioContext, secs: number) {
  const len = Math.floor(ctx.sampleRate * secs);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5);
  }
  return buf;
}

function start(gain: number): Engine {
  // iPhone: play through the silent switch, like a video would (Safari 17+).
  try { const n = navigator as Navigator & { audioSession?: { type: string } }; if (n.audioSession) n.audioSession.type = 'playback'; } catch {}
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AC();
  ctx.resume().catch(() => {});
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  const verb = ctx.createConvolver();
  verb.buffer = impulse(ctx, 5);
  const wet = ctx.createGain(); wet.gain.value = 0.7;
  verb.connect(wet).connect(master);
  const dry = ctx.createGain(); dry.gain.value = 0.4;
  dry.connect(master);
  const tone = ctx.createBiquadFilter();
  tone.type = 'lowpass'; tone.frequency.value = 1200; tone.Q.value = 0.3;
  tone.connect(dry); tone.connect(verb);

  const pad = (f: number, t: number, dur: number, g: number, type: OscillatorType, dest: AudioNode, atk: number, rel: number, detune = 0) => {
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = detune;
    const e = ctx.createGain();
    e.gain.setValueAtTime(0, t);
    e.gain.linearRampToValueAtTime(g, t + atk);
    e.gain.setValueAtTime(g, t + Math.max(atk, dur - rel));
    e.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(e).connect(dest); o.start(t); o.stop(t + dur + 0.05);
  };
  const note = (f: number, t: number, g: number) => {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
    const e = ctx.createGain();
    e.gain.setValueAtTime(0, t);
    e.gain.linearRampToValueAtTime(g, t + 0.25);
    e.gain.exponentialRampToValueAtTime(0.0001, t + 5);
    o.connect(e).connect(tone); o.start(t); o.stop(t + 5.1);
  };

  const e: Engine = { ctx, master, timer: 0, next: ctx.currentTime + 0.1, bar: 0 };
  const schedule = () => {
    while (e.next < ctx.currentTime + 2) {
      const t = e.next, chord = CHORDS[e.bar % CHORDS.length], dur = BAR + 5;
      chord.forEach(n => {
        pad(midi(n), t, dur, 0.05, 'sine', tone, 5, 5, -4);
        pad(midi(n), t, dur, 0.03, 'triangle', tone, 6, 5, 5);
      });
      pad(midi(chord[0] - 12), t, dur, 0.05, 'sine', dry, 4, 5);
      if (Math.random() < 0.6) note(midi(NOTES[Math.floor(Math.random() * NOTES.length)]), t + 3 + Math.random() * 6, 0.05);
      e.next += BAR; e.bar++;
    }
  };
  schedule();
  e.timer = window.setInterval(schedule, 500);
  master.gain.linearRampToValueAtTime(gain, ctx.currentTime + 4);
  return e;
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
    else { eng.current.ctx.resume(); fade(eng.current, target(), 2); }
  };
  const stop = () => {
    const e = eng.current; if (!e) return;
    fade(e, 0, 1.2);
    setTimeout(() => { if (eng.current === e && e.master.gain.value < 0.001) e.ctx.suspend(); }, 1400);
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
    // A short nudge for first-time visitors.
    const h = pref ? 0 : window.setTimeout(() => setHint(true), 6000);
    const h2 = pref ? 0 : window.setTimeout(() => setHint(false), 14000);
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
    const onPlay = (ev: Event) => { const v = ev.target as HTMLMediaElement; if (v instanceof HTMLMediaElement && !v.muted) { playing.add(v); upd(); } };
    const onStop = (ev: Event) => { playing.delete(ev.target as HTMLMediaElement); upd(); };
    const onVol = (ev: Event) => { const v = ev.target as HTMLMediaElement; if (v.muted || v.paused) playing.delete(v); else playing.add(v); upd(); };
    document.addEventListener('play', onPlay, true);
    document.addEventListener('pause', onStop, true);
    document.addEventListener('ended', onStop, true);
    document.addEventListener('emptied', onStop, true);
    document.addEventListener('volumechange', onVol, true);
    const prune = window.setInterval(upd, 1000);
    // Quiet while the tab is hidden.
    const vis = () => { const e = eng.current; if (!e) return; if (document.hidden) e.ctx.suspend(); else if (localStorage.getItem(KEY) === 'on') e.ctx.resume(); };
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
      const e = eng.current; if (e) { clearInterval(e.timer); e.ctx.close(); eng.current = null; }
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
