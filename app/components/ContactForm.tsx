'use client';
import { track } from '../track';
import { failText } from '../text';
import { useFieldErrors } from './fieldErrors';
import { useEffect, useRef, useState } from 'react';

const kinds = ['Video ad', 'Motion graphics', 'SaaS / product promo', 'Video editing', 'Reels', 'Something else'];
type State = 'idle' | 'sending' | 'sent' | 'error';
const MAX = 1500; // characters in the project details

/** Small project brief form. Posts to the site's own /api/contact, which emails Tanvir and the sender. */
export default function ContactForm() {
  const [state, setState] = useState<State>('idle');
  const [err, setErr] = useState('');
  const check = useFieldErrors('cf', { name: 'Please add your name.', email: 'Please add your email, so I can reply.', message: 'Please tell me a little about the project.' });
  const [kind, setKind] = useState<string[]>([]);
  const [len, setLen] = useState(0);
  const started = useRef(Date.now());
  const form = useRef<HTMLFormElement>(null);

  // Unsent text is kept on this device, so leaving to watch a video doesn't lose the message.
  const KEY = 'cf-draft';
  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || 'null');
      const f = form.current;
      if (!d || !f) return;
      for (const n of ['name', 'email', 'message'] as const) {
        const el = f.elements.namedItem(n) as HTMLInputElement | null;
        if (el && typeof d[n] === 'string' && !el.value) el.value = d[n];
      }
      if (Array.isArray(d.kind)) setKind(d.kind.filter((k: string) => kinds.includes(k)));
      if (typeof d.message === 'string') setLen(d.message.length);
    } catch {}
  }, []);
  // The price calculator sends its choices here. Text the visitor already typed is kept below them.
  useEffect(() => {
    const fill = (e: Event) => {
      const { kind: k, message } = (e as CustomEvent<{ kind: string; message: string }>).detail;
      setState('idle'); setKind([k]);
      requestAnimationFrame(() => {
        const f = form.current; if (!f) return;
        const box = f.elements.namedItem('message') as HTMLTextAreaElement;
        const typed = box.value.replace(/^Type: [\s\S]*?About the project: ?/, '').trim();
        box.value = (message + typed).slice(0, MAX);
        setLen(box.value.length);
        const first = ['name', 'email', 'message'].map(n => f.elements.namedItem(n) as HTMLInputElement).find(x => !x.value) || box;
        first.focus({ preventScroll: true });
        // Pictures above the form load on the way and push it down, so line it up again until things settle
        // or the visitor scrolls, taps or types.
        const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
        let hands = false;
        const stop = () => { hands = true; events.forEach(n => removeEventListener(n, stop)); };
        events.forEach(n => addEventListener(n, stop, { passive: true }));
        const go = () => { if (!hands) f.scrollIntoView({ block: 'start', behavior: 'instant' }); };
        go();
        [120, 400, 900, 1600].forEach(ms => setTimeout(go, ms));
        setTimeout(stop, 1700);
        save([k]);
      });
    };
    addEventListener('project-brief', fill);
    return () => removeEventListener('project-brief', fill);
  });
  const save = (k = kind) => {
    const f = form.current; if (!f) return;
    const v = (n: string) => (f.elements.namedItem(n) as HTMLInputElement | null)?.value || '';
    try {
      if (!v('name') && !v('email') && !v('message') && !k.length) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, JSON.stringify({ name: v('name'), email: v('email'), message: v('message'), kind: k }));
    } catch {}
  };

  const toggle = (k: string) => setKind(v => { const n = v.includes(k) ? v.filter(x => x !== k) : [...v, k]; save(n); return n; });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState('sending'); setErr('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: f.get('name'), email: f.get('email'), message: f.get('message'),
          kind, website: f.get('website'), elapsed: Date.now() - started.current,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      track('generate_lead', { form: 'contact' });
      setState('sent');
      try { localStorage.removeItem(KEY); } catch {}
    } catch (x) {
      setErr(failText(x));
      setState('error');
    }
  }

  if (state === 'sent') {
    return (
      <div className="cf cf-done" role="status">
        <span className="cf-tick" aria-hidden="true">✓</span>
        <h3>Thank you!</h3>
        <p>Your message has been sent. I&rsquo;ll get back to you shortly.</p>
        <button className="btn-text" onClick={() => { setState('idle'); setKind([]); setLen(0); started.current = Date.now(); }}>Send another<span>↺</span></button>
      </div>
    );
  }

  return (
    <form className="cf" id="message" ref={form} onSubmit={submit} onInput={() => save()} {...check.form}>
      <div className="cf-head">
        <span className="cf-dot" aria-hidden="true" />
        <span className="mono">New message</span>
        <span className="mono cf-to">to Tanvir</span>
      </div>
      <div className="cf-row">
        <label className="cf-field"><span>Your name</span>
          <input name="name" required maxLength={80} autoComplete="name" placeholder="Jane Smith" {...check.field('name')} />{check.error('name')}
        </label>
        <label className="cf-field"><span>Email</span>
          <input name="email" type="email" required maxLength={120} autoComplete="email" placeholder="you@company.com" {...check.field('email')} />{check.error('email')}
        </label>
      </div>
      <fieldset className="cf-kinds">
        <legend>What do you need?</legend>
        {kinds.map(k => (
          <button type="button" key={k} className={kind.includes(k) ? 'on' : ''} aria-pressed={kind.includes(k)} onClick={() => toggle(k)}>{k}</button>
        ))}
      </fieldset>
      <label className="cf-field"><span className="cf-lab">Project details<em className={`cf-count${len > MAX * 0.9 ? ' near' : ''}`} aria-live="polite">{len} / {MAX}</em></span>
        <textarea name="message" required minLength={10} maxLength={MAX} rows={5} onChange={e => setLen(e.currentTarget.value.length)}
          placeholder="Tell me about the video, length, deadline and budget…" {...check.field('message')} />{check.error('message')}
      </label>
      <label className="cf-hp" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <div className="cf-foot">
        <p className="cf-note">{state === 'error' ? <span className="cf-err" role="alert">{err}</span> : 'I\u2019ll get back to you shortly.'}</p>
        <button className="btn-pill" type="submit" disabled={state === 'sending'} data-cursor="Send">
          {state === 'sending' ? 'Sending…' : 'Send message'}<span className="arr">↗</span>
        </button>
      </div>
    </form>
  );
}
