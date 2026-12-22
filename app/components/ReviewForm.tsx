'use client';
import { track } from '../track';
import { failText } from '../text';
import { useFieldErrors } from './fieldErrors';
import { useRef, useState } from 'react';

const kinds = ['Video ad', 'Motion graphics', 'SaaS / product promo', 'Video editing', 'Reels', 'Something else'];
const MAX = 600;
const words = ['', 'Poor', 'Okay', 'Good', 'Great', 'Excellent'];
type State = 'idle' | 'sending' | 'sent' | 'error';

/** Review form. Posts to /api/review; Tanvir gets an email to approve it before it shows on the site. */
export default function ReviewForm() {
  const [state, setState] = useState<State>('idle');
  const [err, setErr] = useState('');
  const check = useFieldErrors('rv', { rating: 'Please choose a star rating.', name: 'Please add your name.', email: 'Please add your email. It is never shown.', text: 'Please write a few words about our project.', consent: 'Please tick this box, so I can show your review.' });
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [kind, setKind] = useState('');
  const [len, setLen] = useState(0);
  const started = useRef(Date.now());

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!rating) { setErr('Please choose a star rating.'); setState('error'); return; }
    const f = new FormData(e.currentTarget);
    setState('sending'); setErr('');
    try {
      const res = await fetch('/api/review', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: f.get('name'), role: f.get('role'), email: f.get('email'), text: f.get('text'), kind, rating,
          consent: f.get('consent') === 'on', website: f.get('website'), elapsed: Date.now() - started.current,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      track('review_submit', {});
      setState('sent');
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
        <p>Your review is in. It will appear here once I&rsquo;ve checked it, usually within a day.</p>
      </div>
    );
  }

  const shown = hover || rating;
  return (
    <form className="cf rv-form" onSubmit={submit} {...check.form}>
      <div className="cf-head">
        <span className="cf-dot" aria-hidden="true" />
        <span className="mono">New review</span>
        <span className="mono cf-to">for Tanvir</span>
      </div>
      <fieldset className="rv-rate" onMouseLeave={() => setHover(0)}>
        <legend>Your rating</legend>
        <div className="rv-rate-row">
          {[1, 2, 3, 4, 5].map(n => (
            <label key={n} className={n <= shown ? 'on' : ''} onMouseEnter={() => setHover(n)}>
              <input type="radio" name="rating" value={n} required {...check.field('rating')} checked={rating === n} onChange={() => setRating(n)} />
              <span aria-hidden="true">★</span><span className="sr-only">{n} star{n > 1 ? 's' : ''}</span>
            </label>
          ))}
          <em className="mono" aria-live="polite">{words[shown]}</em>
        </div>
        {check.error('rating')}
      </fieldset>
      <div className="cf-row">
        <label className="cf-field"><span>Your name</span>
          <input name="name" required maxLength={60} autoComplete="name" placeholder="Jane Smith" {...check.field('name')} />{check.error('name')}
        </label>
        <label className="cf-field"><span>Role &amp; company <i>(optional)</i></span>
          <input name="role" maxLength={80} autoComplete="organization-title" placeholder="Founder, Acme" />
        </label>
      </div>
      <label className="cf-field"><span>Email <i>(never shown, only so I know it&rsquo;s you)</i></span>
        <input name="email" type="email" required maxLength={120} autoComplete="email" placeholder="you@company.com" {...check.field('email')} />{check.error('email')}
      </label>
      <fieldset className="cf-kinds">
        <legend>What did we work on? <i>(optional)</i></legend>
        {kinds.map(k => (
          <button type="button" key={k} className={kind === k ? 'on' : ''} aria-pressed={kind === k} onClick={() => setKind(kind === k ? '' : k)}>{k}</button>
        ))}
      </fieldset>
      <label className="cf-field"><span className="cf-lab">Your review<em className={`cf-count${len > MAX * 0.9 ? ' near' : ''}`} aria-live="polite">{len} / {MAX}</em></span>
        <textarea name="text" required minLength={20} maxLength={MAX} rows={5} onChange={e => setLen(e.currentTarget.value.length)}
          placeholder="How was working together? What did the video do for you?" {...check.field('text')} />{check.error('text')}
      </label>
      <label className="rv-consent"><input type="checkbox" name="consent" required {...check.field('consent')} /><span>I agree that my review, name and role can be shown on tanvirahmedshuvo.com.</span></label>
      {check.error('consent')}
      <label className="cf-hp" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <div className="cf-foot">
        <p className="cf-note">{state === 'error' ? <span className="cf-err" role="alert">{err}</span> : 'Shown after a quick check.'}</p>
        <button className="btn-pill" type="submit" disabled={state === 'sending'} data-cursor="Send">
          {state === 'sending' ? 'Sending…' : 'Send review'}<span className="arr">↗</span>
        </button>
      </div>
    </form>
  );
}
