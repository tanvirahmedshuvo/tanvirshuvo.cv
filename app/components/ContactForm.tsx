'use client';
import { useRef, useState } from 'react';

const kinds = ['Video ad', 'Motion graphics', 'SaaS / product promo', 'Video editing', 'Reels', 'Something else'];
type State = 'idle' | 'sending' | 'sent' | 'error';
const MAX = 1500; // characters in the project details

/** Small project brief form. Posts to the site's own /api/contact, which emails Tanvir and the sender. */
export default function ContactForm() {
  const [state, setState] = useState<State>('idle');
  const [err, setErr] = useState('');
  const [kind, setKind] = useState<string[]>([]);
  const [len, setLen] = useState(0);
  const started = useRef(Date.now());

  const toggle = (k: string) => setKind(v => (v.includes(k) ? v.filter(x => x !== k) : [...v, k]));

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
      setState('sent');
    } catch (x) {
      setErr(x instanceof Error ? x.message : 'Something went wrong.');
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
    <form className="cf" id="message" onSubmit={submit} noValidate={false}>
      <div className="cf-head">
        <span className="cf-dot" aria-hidden="true" />
        <span className="mono">New message</span>
        <span className="mono cf-to">to Tanvir</span>
      </div>
      <div className="cf-row">
        <label className="cf-field"><span>Your name</span>
          <input name="name" required maxLength={80} autoComplete="name" placeholder="Jane Smith" />
        </label>
        <label className="cf-field"><span>Email</span>
          <input name="email" type="email" required maxLength={120} autoComplete="email" placeholder="you@company.com" />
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
          placeholder="Tell me about the video, length, deadline and budget…" />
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
