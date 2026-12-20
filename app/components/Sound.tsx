'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * Soft ambient background music, made in the browser with the Web Audio API:
 * no audio file to download and no licensing. Slow pad chords, a quiet bass note
 * and the odd high "sparkle" through a long reverb.
 * Off by default (browsers block sound until the visitor acts). The choice is
 * remembered; it pauses while one of the site's videos plays with sound.
 */
const KEY = 'ambient-music';
const VOL = 0.4; // about -32 dB RMS after mixing: quiet background, still audible on laptop and phone speakers
const BAR = 9; // seconds per chord
const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
// Am9 - Fmaj7 - Cmaj7 - G6 (add9), voiced warm and close.
const CHORDS = [[57, 60, 64, 67, 71], [53, 57, 60, 64, 67], [48, 55, 59, 64, 67], [55, 59, 62, 64, 69]];
const SPARK = [76, 79, 81, 83, 84, 88]; // A minor pentatonic, high

type Engine = { ctx: AudioContext; master: GainNode; timer: number; next: number; bar: number };

function impulse(ctx: AudioContext, secs: number) {
  const len = Math.floor(ctx.sampleRate * secs);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  return buf;
}

function start(): Engine {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  // iPhone: play through the silent switch, like a video would (Safari 17+).
  try { const n = navigator as Navigator & { audioSession?: { type: string } }; if (n.audioSession) n.audioSession.type = 'playback'; } catch {}
  const ctx = new AC();
  ctx.resume().catch(() => {});
  const master = ctx.createGain();
  master.gain.value = 0;
  const comp = ctx.createDynamicsCompressor();
  master.connect(comp).connect(ctx.destination);
  const verb = ctx.createConvolver();
  verb.buffer = impulse(ctx, 4);
  const wet = ctx.createGain(); wet.gain.value = 0.55;
  verb.connect(wet).connect(master);
  const dry = ctx.createGain(); dry.gain.value = 0.5;
  dry.connect(master);
  // Gentle, slow filter movement over the pads.
  const tone = ctx.createBiquadFilter();
  tone.type = 'lowpass'; tone.frequency.value = 2400; tone.Q.value = 0.4;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05;
  const lfoAmt = ctx.createGain(); lfoAmt.gain.value = 600;
  lfo.connect(lfoAmt).connect(tone.frequency); lfo.start();
  tone.connect(dry); tone.connect(verb);

  const voice = (f: number, t: number, dur: number, gain: number, type: OscillatorType, dest: AudioNode, atk: number, rel: number, detune = 0) => {
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = detune;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + atk);
    g.gain.setValueAtTime(gain, t + Math.max(atk, dur - rel));
    g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g).connect(dest); o.start(t); o.stop(t + dur + 0.05);
  };

  const e: Engine = { ctx, master, timer: 0, next: ctx.currentTime + 0.1, bar: 0 };
  const schedule = () => {
    while (e.next < ctx.currentTime + 2) {
      const t = e.next, chord = CHORDS[e.bar % CHORDS.length];
      const dur = BAR + 3; // overlap into the next chord
      chord.forEach(n => {
        // An octave up, where small laptop and phone speakers can play it.
        voice(midi(n + 12), t, dur, 0.035, 'triangle', tone, 3, 3.5, -5);
        voice(midi(n + 12), t, dur, 0.03, 'sine', tone, 3.5, 3.5, 6);
      });
      voice(midi(chord[0]), t, dur, 0.05, 'sine', dry, 2.5, 3);
      // A few soft high notes, at random moments within the bar.
      for (let k = 0; k < 3; k++) if (Math.random() < 0.55) {
        const at = t + 1 + Math.random() * (BAR - 2);
        voice(midi(SPARK[Math.floor(Math.random() * SPARK.length)]), at, 2.6, 0.03, 'sine', verb, 0.02, 2.5);
      }
      e.next += BAR; e.bar++;
    }
  };
  schedule();
  e.timer = window.setInterval(schedule, 500);
  master.gain.linearRampToValueAtTime(VOL, ctx.currentTime + 3);
  return e;
}

function fade(e: Engine, to: number, secs: number) {
  const g = e.master.gain, t = e.ctx.currentTime;
  g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + secs);
}

export default function Sound() {
  const [on, setOn] = useState(false);
  const [hint, setHint] = useState(false);
  const eng = useRef<Engine | null>(null);
  const ducked = useRef(false);

  const play = () => {
    if (!eng.current) eng.current = start();
    else { eng.current.ctx.resume(); fade(eng.current, ducked.current ? 0 : VOL, 2); }
  };
  const stop = () => {
    const e = eng.current; if (!e) return;
    fade(e, 0, 1.2);
    setTimeout(() => { if (eng.current === e && e.master.gain.value < 0.01) e.ctx.suspend(); }, 1400);
  };

  const toggle = () => {
    const next = !on;
    setOn(next); setHint(false);
    try { localStorage.setItem(KEY, next ? 'on' : 'off'); } catch {}
    if (next) play(); else stop();
  };

  useEffect(() => {
    let pref: string | null = null;
    try { pref = localStorage.getItem(KEY); } catch {}
    // A visitor who turned it on before: start again on their first tap, click or key.
    let first: ((ev?: Event) => void) | null = null;
    if (pref === 'on') {
      first = (ev?: Event) => {
        // A click on the sound button itself is handled by the button (it would otherwise switch straight back off).
        if ((ev?.target as Element | null)?.closest?.('.snd')) { remove(); return; }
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
      if (e.ctx.state === 'running') fade(e, quiet ? 0 : VOL, quiet ? 0.6 : 2.5);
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
      clearTimeout(h); clearTimeout(h2); clearInterval(prune);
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
    <button type="button" className={`snd${on ? ' on' : ''}${hint ? ' hint' : ''}`} onClick={toggle}
      aria-pressed={on} aria-label={on ? 'Turn background music off' : 'Turn background music on'} title={on ? 'Music on' : 'Music off'}>
      <span className="snd-bars" aria-hidden="true"><i /><i /><i /><i /></span>
      {hint && <span className="snd-tip" aria-hidden="true">Music?</span>}
    </button>
  );
}
