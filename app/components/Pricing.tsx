'use client';
import { useState } from 'react';
import Reveal from './Reveal';
import Label from './Label';
import { track } from '../track';
import { deposit, editPrice, longAfter, prices, rounds, usd } from '../data';

type Kind = 'Reels' | 'Video editing' | 'Video ad' | 'Motion graphics' | 'SaaS / product promo';
// `kind` matches the buttons in the contact form.
const types: { kind: Kind; label: string; was?: string; note: string }[] = [
  { kind: 'Reels', label: 'Shorts & Reels', was: usd(prices.regular.short), note: `${usd(prices.short)} each` },
  { kind: 'Video editing', label: 'Video editing', was: usd(prices.regular.minute), note: `${usd(prices.minute)} per minute` },
  { kind: 'SaaS / product promo', label: 'SaaS motion video', was: usd(prices.regular.saas), note: `${usd(prices.saas)} per project` },
  { kind: 'Video ad', label: 'Video ad', note: 'Custom quote' },
  { kind: 'Motion graphics', label: 'Motion graphics', note: 'Custom quote' },
];
const MAX_MINS = 60;
const lengths = ['Up to 30 seconds', '30 to 60 seconds', '1 to 2 minutes', 'Not sure yet'];
const included = ['Editing, colour and sound', 'Captions and on-screen text', `${rounds} rounds of changes`, 'Exports for every platform you need', 'Source files if you ask for them'];
const promises = [
  ['One price, agreed first', 'I confirm the full price in writing before any work starts.'],
  ['Nothing added later', 'If you want something extra, I tell you the cost first. You decide.'],
  ['Hiring through Upwork?', 'Upwork adds its own client fee at checkout. It goes to Upwork, not to me.'],
];
const s = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

function Stepper({ label, value, max, set }: { label: string; value: number; max: number; set: (n: number) => void }) {
  return (
    <div className="pc-step" role="group" aria-label={label}>
      <button type="button" aria-label="One less" disabled={value <= 1} onClick={() => set(value - 1)}>−</button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label="One more" disabled={value >= max} onClick={() => set(value + 1)}>+</button>
    </div>
  );
}

/** The /pricing/ page. Price calculator: pick a video type, length and amount, then send the choices to the contact form. */
export default function Pricing() {
  const [kind, setKind] = useState<Kind>('Reels');
  const [mins, setMins] = useState(5);
  const [len, setLen] = useState(lengths[1]);
  const [count, setCount] = useState(1);

  const t = types.find(x => x.kind === kind)!;
  const edit = kind === 'Video editing';
  const reel = kind === 'Reels', saas = kind === 'SaaS / product promo';
  const cost = (p: { short: number; minute: number; longMinute: number; saas: number }) => (reel ? p.short : edit ? editPrice(mins, p) : saas ? p.saas : 0);
  const each = cost(prices);
  const total = each * count;
  const regular = cost(prices.regular) * count;
  const what = kind === 'Reels' ? s(count, 'Short/Reel').replace('Short/Reels', 'Shorts/Reels') : s(count, 'video');
  const sum = kind === 'Reels' ? `${what} × ${usd(prices.short)}` : edit ? (mins > longAfter ? `${what} × (${longAfter} min × ${usd(prices.minute)} + ${mins - longAfter} min × ${usd(prices.longMinute)})` : `${what} × ${s(mins, 'minute')} × ${usd(prices.minute)}`) : saas ? `${s(count, 'project')} × ${usd(prices.saas)}` : `${what}, ${len.toLowerCase()}`;

  const send = () => {
    const lines = [`Type: ${t.label}`, edit ? `Finished length: ${s(mins, 'minute')} each` : reel ? '' : `Length: ${len}`, `How many: ${count}`,
      total ? `Estimate from your site: ${usd(total)} (first project price, regular ${usd(regular)})` : 'Please send me a quote.'];
    track('price_calculator_send', { type: kind, value: total, currency: 'USD' });
    dispatchEvent(new CustomEvent('project-brief', { detail: { kind, message: lines.filter(Boolean).join('\n') + '\n\nAbout the project: ' } }));
  };

  return (
    <section className="pc sec" id="pricing">
      <div className="head-row">
        <Reveal><Label>Pricing</Label></Reveal>
        <Reveal as="h1" delay={0.05}>Calculate your price</Reveal>
      </div>
      <Reveal className="pc-box" delay={0.08}>
        <div className="pc-form">
          <fieldset>
            <legend>What do you need?</legend>
            <div className="pc-types">
              {types.map(x => (
                <label key={x.kind} className="pc-type">
                  <input type="radio" name="pc-kind" checked={kind === x.kind} onChange={() => setKind(x.kind)} />
                  <span><b>{x.label}</b><small>{x.was && <><span className="sr-only">Regular price </span><s>{x.was}</s><span className="sr-only">, first project </span> </>}{x.note}</small></span>
                </label>
              ))}
            </div>
          </fieldset>
          {edit && (
            <div className="pc-line">
              <label htmlFor="pc-mins"><b>Finished length of each video</b><small>{s(mins, 'minute')}</small></label>
              <input id="pc-mins" type="range" min={1} max={MAX_MINS} value={mins} aria-valuetext={s(mins, 'minute')} onChange={e => setMins(+e.target.value)}
                style={{ '--p': `${(mins - 1) / (MAX_MINS - 1) * 100}%` } as React.CSSProperties} />
              <p className="pc-long">Longer video, lower price: {usd(prices.minute)} per minute for the first {longAfter} minutes, then {usd(prices.longMinute)} per minute.</p>
            </div>
          )}
          {!reel && !edit && (
            <div className="pc-line">
              <label htmlFor="pc-len"><b>Length of each video</b></label>
              <select id="pc-len" value={len} onChange={e => setLen(e.target.value)}>{lengths.map(l => <option key={l}>{l}</option>)}</select>
            </div>
          )}
          <div className="pc-line pc-count">
            <b>How many videos?</b>
            <Stepper label="How many videos" value={count} max={50} set={setCount} />
          </div>
        </div>
        <div className="pc-sum">
          <span className="pc-badge">{total ? `${Math.round((1 - total / regular) * 100)}% off your first project` : 'First project discount'}</span>
          {total > 0 && <p className="pc-was">Regular price <s>{usd(regular)}</s></p>}
          <p className="pc-total" aria-live="polite">{total ? <><span className="sr-only">Estimate: </span>{usd(total)}</> : 'Custom quote'}</p>
          <p className="pc-math">{sum}</p>
          {total > 0 && <p className="pc-pay">Working directly with me: <b>{usd(total * deposit / 100)}</b> to start ({deposit}%), <b>{usd(total - total * deposit / 100)}</b> when you approve the video. <a href="#rules" onClick={e => { e.preventDefault(); dispatchEvent(new Event('open-rules')); }}>See the rules</a></p>}
          <p className="pc-note">{total
            ? 'The discount is for your first project with me. From the second project on, the regular price applies.'
            : 'The price depends on the style and the script. Send me the details and I will reply with a price, including a discount for your first project with me.'}</p>
          <button type="button" className="btn-pill" onClick={send}>{total ? 'Send details' : 'Ask for a quote'}<span className="arr" aria-hidden="true">↗</span></button>
        </div>
        <div className="pc-clear">
          <h2>No hidden charges</h2>
          <div>
            <h3>Included in the price</h3>
            <ul>{included.map(x => <li key={x}>{x}</li>)}</ul>
          </div>
          <dl>{promises.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        </div>
      </Reveal>
    </section>
  );
}
