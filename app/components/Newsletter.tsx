'use client';
import { track } from '../track';
import { useRef, useState } from 'react';

type State = 'idle' | 'sending' | 'done' | 'error';

/** "The cut" newsletter sign-up. Posts to /api/subscribe, which saves the email and sends a welcome email. */
export default function Newsletter() {
  const [state, setState] = useState<State>('idle');
  const [err, setErr] = useState('');
  const started = useRef(Date.now());

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState('sending'); setErr('');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: f.get('email'), website: f.get('website'), elapsed: Date.now() - started.current }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      track('sign_up', { method: 'newsletter' });
      setState('done');
    } catch (x) {
      setErr(x instanceof Error ? x.message : 'Something went wrong.');
      setState('error');
    }
  }

  return (
    <div className="news">
      <div className="news-copy">
        <span className="mono news-k"><i aria-hidden="true" />The cut · Newsletter</span>
        <h3>Fresh work, straight to your inbox.</h3>
        <p>New reels, motion pieces and open project slots. A few emails a month at most. Unsubscribe anytime.</p>
      </div>
      {state === 'done' ? (
        <p className="news-done" role="status"><span aria-hidden="true">✓</span>You&rsquo;re on the list! Check your inbox for a welcome email.</p>
      ) : (
        <form className="news-form" onSubmit={submit}>
          <label className="sr-only" htmlFor="nl-email">Your email</label>
          <input id="nl-email" name="email" type="email" required maxLength={120} autoComplete="email" placeholder="you@company.com" />
          <label className="cf-hp" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
          <button className="btn-pill white" type="submit" disabled={state === 'sending'} data-cursor="Join">
            {state === 'sending' ? 'Joining…' : 'Subscribe'}<span className="arr">↗</span>
          </button>
          {state === 'error' && <span className="news-err" role="alert">{err}</span>}
        </form>
      )}
    </div>
  );
}
