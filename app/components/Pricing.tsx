'use client';
import { useEffect, useRef, useState } from 'react';
import Reveal from './Reveal';
import Label from './Label';
import { track } from '../track';
import { links, deposit, editPrice, longAfter, prices, rounds, usd } from '../data';

type Kind = 'Reels' | 'Video editing' | 'Video ad' | 'Motion graphics' | 'SaaS / product promo';
// `kind` matches the buttons in the contact form.
const types: { kind: Kind; label: string; was?: string; note: string }[] = [
  { kind: 'Reels', label: 'Shorts & Reels', was: usd(prices.regular.short), note: `${usd(prices.short)} each` },
  { kind: 'Video editing', label: 'YouTube & video editing', was: usd(prices.regular.minute), note: `${usd(prices.minute)} per minute` },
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

type Choice = { count: number; mins: number; len: string };
const fresh: Choice = { count: 1, mins: 5, len: '' };
type Prices = { short: number; minute: number; longMinute: number; saas: number };
/** Price of one video. 0 = custom quote. */
const each = (k: Kind, c: Choice, p: Prices) => (k === 'Reels' ? p.short : k === 'Video editing' ? editPrice(c.mins, p) : k === 'SaaS / product promo' ? p.saas : 0);
const amount = (k: Kind, n: number) => (k === 'Reels' ? s(n, 'Short/Reel').replace('Short/Reels', 'Shorts/Reels') : s(n, k === 'SaaS / product promo' ? 'project' : 'video'));
/** How the price of one choice is worked out, e.g. "2 videos × 5 minutes × $15". */
const math = (k: Kind, c: Choice) => {
  const what = amount(k, c.count);
  if (k === 'Reels') return `${what} × ${usd(prices.short)}`;
  if (k === 'SaaS / product promo') return `${what} × ${usd(prices.saas)}`;
  if (k === 'Video editing') return c.mins > longAfter
    ? `${what} × (${longAfter} min × ${usd(prices.minute)} + ${c.mins - longAfter} min × ${usd(prices.longMinute)})`
    : `${what} × ${s(c.mins, 'minute')} × ${usd(prices.minute)}`;
  return `${what}${c.len ? `, ${c.len.toLowerCase()}` : ''}`;
};

/** The /pricing/ page. Price calculator: pick one or more video types, set length and amount for each, then send the choices to the contact form. */
export default function Pricing() {
  const form = useRef<HTMLDivElement>(null), price = useRef<HTMLParagraphElement>(null);
  // Nothing is picked for the visitor. Clearing a choice and picking it again starts it fresh.
  const [picked, setPicked] = useState<Partial<Record<Kind, Choice>>>({});
  const toggle = (k: Kind) => setPicked(v => { const n = { ...v }; if (n[k]) delete n[k]; else n[k] = fresh; return n; });
  const change = (k: Kind, c: Partial<Choice>) => setPicked(v => (v[k] ? { ...v, [k]: { ...v[k]!, ...c } } : v));

  // On a slow connection people tap before the scripts are ready. Take over what they already ticked.
  useEffect(() => {
    const early = [...(form.current?.querySelectorAll<HTMLInputElement>('.pc-type input') ?? [])].flatMap((el, i) => (el.checked ? [types[i].kind] : []));
    if (early.length) setPicked(v => ({ ...Object.fromEntries(early.map(k => [k, fresh])), ...v }));
  }, []);

  const items = types.filter(t => picked[t.kind]).map(t => ({ ...t, c: picked[t.kind]! }));
  const any = items.length > 0, many = items.length > 1;
  const sumOf = (p: Prices) => items.reduce((n, x) => n + each(x.kind, x.c, p) * x.c.count, 0);
  const total = sumOf(prices), regular = sumOf(prices.regular);
  const quotes = items.filter(x => !each(x.kind, x.c, prices));

  // Phones: the price sits below the options, so a small bar shows it while the options are on screen.
  const [bar, setBar] = useState(false);
  useEffect(() => {
    const on = { form: false, price: false };
    const io = new IntersectionObserver(es => {
      for (const e of es) on[e.target === form.current ? 'form' : 'price'] = e.isIntersecting;
      setBar(on.form && !on.price);
    }, { rootMargin: '-72px 0px 0px 0px' });
    if (form.current) io.observe(form.current);
    if (price.current) io.observe(price.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    document.documentElement.toggleAttribute('data-pc-bar', bar && any);   // hides the "Start a project" bar meanwhile
    return () => document.documentElement.removeAttribute('data-pc-bar');
  }, [bar, any]);

  const send = () => {
    if (!any) return;
    const lines = [`Type: ${items.map(x => x.label).join(' + ')}`,
      ...items.map(({ kind, label, c }) => {
        const cost = each(kind, c, prices) * c.count;
        const len = kind === 'Reels' ? '' : kind === 'Video editing' ? `, ${s(c.mins, 'minute')} each` : `, length: ${c.len || 'not chosen yet'}`;
        return `- ${label}: ${amount(kind, c.count)}${len}, ${cost ? usd(cost) : 'custom quote'}`;
      }),
      total ? `Estimate from your site: ${usd(total)} (first project price, regular ${usd(regular)})` : '',
      quotes.length ? `Please send me a quote${total ? ` for: ${quotes.map(x => x.label).join(', ')}` : ''}.` : ''];
    track('price_calculator_send', { type: items.map(x => x.kind).join(', '), value: total, currency: 'USD' });
    dispatchEvent(new CustomEvent('project-brief', { detail: { kinds: items.map(x => x.kind), message: lines.filter(Boolean).join('\n') + '\n\nAbout the project: ' } }));
  };

  return (
    <section className="pc sec" id="pricing">
      <div className="head-row">
        <Reveal><Label>Pricing</Label></Reveal>
        <h1 className="h1-in">Calculate your price</h1>
      </div>
      <Reveal className="pc-box" delay={0.08}>
        <div className="pc-form" ref={form}>
          <fieldset>
            <legend>What do you need? <small className="pc-hint">Choose one or more</small></legend>
            <div className="pc-types">
              {types.map(x => (
                <label key={x.kind} className="pc-type">
                  <input type="checkbox" checked={!!picked[x.kind]} onChange={() => toggle(x.kind)} />
                  <span><b>{x.label}</b><small>{x.was && <><span className="sr-only">Regular price </span><s>{x.was}</s><span className="sr-only">, first project </span> </>}<em>{x.note}</em></small></span>
                </label>
              ))}
            </div>
          </fieldset>
          {items.map(({ kind, label, c }, i) => (
            <div key={kind} className="pc-item" role="group" aria-label={label}>
              {many && <p className="pc-item-t"><b>{label}</b><span>{each(kind, c, prices) ? usd(each(kind, c, prices) * c.count) : 'Custom quote'}</span></p>}
              {kind === 'Video editing' && (
                <div className="pc-line">
                  <label htmlFor="pc-mins"><b>Finished length of each video</b><small>{s(c.mins, 'minute')}</small></label>
                  <input id="pc-mins" type="range" min={1} max={MAX_MINS} value={c.mins} aria-valuetext={s(c.mins, 'minute')} onChange={e => change(kind, { mins: +e.target.value })}
                    style={{ '--p': `${(c.mins - 1) / (MAX_MINS - 1) * 100}%` } as React.CSSProperties} />
                  <p className="pc-long">For YouTube and other long videos: {usd(prices.minute)} per minute for the first {longAfter} minutes, then {usd(prices.longMinute)} per minute. I count the finished video, not your raw footage.</p>
                </div>
              )}
              {kind !== 'Video editing' && kind !== 'Reels' && (
                <div className="pc-line">
                  <label htmlFor={`pc-len-${i}`}><b>Length of each video</b></label>
                  <select id={`pc-len-${i}`} value={c.len} onChange={e => change(kind, { len: e.target.value })}><option value="" disabled>Choose a length</option>{lengths.map(l => <option key={l}>{l}</option>)}</select>
                </div>
              )}
              <div className="pc-line pc-count">
                <b>How many videos?</b>
                <Stepper label={`How many videos: ${label}`} value={c.count} max={50} set={n => change(kind, { count: n })} />
              </div>
            </div>
          ))}
        </div>
        <div className="pc-sum">
          <span className="pc-badge">{total ? `${Math.round((1 - total / regular) * 100)}% off your first project` : 'First project discount'}</span>
          {total > 0 && <p className="pc-was">Regular price <s>{usd(regular)}</s></p>}
          <p className="pc-total" aria-live="polite" ref={price}>{total ? <><span className="sr-only">Estimate: </span>{usd(total)}</> : any ? 'Custom quote' : 'Your price'}</p>
          {any && !many && <p className="pc-math">{math(items[0].kind, items[0].c)}</p>}
          {many && <ul className="pc-list">{items.map(({ kind, label, c }) => (
            <li key={kind}><span><b>{label}</b><small>{math(kind, c)}</small></span><em>{each(kind, c, prices) ? usd(each(kind, c, prices) * c.count) : 'Quote'}</em></li>
          ))}</ul>}
          {total > 0 && quotes.length > 0 && <p className="pc-math">Plus a custom quote for {quotes.map(x => x.label).join(' and ')}.</p>}
          {total > 0 && <div className="pc-pay">
            <dl>
              <div><dt>To start ({deposit}%)</dt><dd>{usd(total * deposit / 100)}</dd></div>
              <div><dt>On approval</dt><dd>{usd(total - total * deposit / 100)}</dd></div>
            </dl>
            <p>This is for working directly with me. On Upwork you pay through Upwork. <a href="#rules" onClick={e => { e.preventDefault(); dispatchEvent(new Event('open-rules')); }}>See the rules</a></p>
          </div>}
          <p className="pc-note">{!any ? 'Choose what you need and your price shows here.' : total
            ? 'The discount is for your first project with me. From the second project on, the regular price applies.'
            : 'The price depends on the style and the script. Send me the details and I will reply with a price, including a discount for your first project with me.'}</p>
          {any && <button type="button" className="btn-pill" onClick={send}>{total ? 'Send details' : 'Ask for a quote'}<span className="arr" aria-hidden="true">↗</span></button>}
          {any && <p className="pc-free">A quote is free. You pay nothing now.{links.call && <> Prefer to talk? <a href={links.call} target="_blank" rel="noopener">Book a free call</a>.</>}</p>}
        </div>
        <div className="pc-inc">
          <h2>Included in the price</h2>
          <ul>{included.map(x => <li key={x}>{x}</li>)}</ul>
        </div>
        <div className="pc-clear">
          <h2>No hidden charges</h2>
          <dl>{promises.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        </div>
      </Reveal>
      <a className={`pc-bar${bar && any ? ' on' : ''}`} href="#pc-price" tabIndex={-1} aria-hidden="true"
        onClick={e => { e.preventDefault(); price.current?.closest('.pc-sum')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }}>
        <span>{many ? `${items.length} types of video` : items[0]?.label}<small>{!total ? 'Price after I see the details' : many ? (quotes.length ? 'Plus a custom quote' : 'Total') : any && math(items[0].kind, items[0].c)}</small></span>
        <b>{total ? usd(total) : 'Custom quote'}</b><i>↓</i>
      </a>
    </section>
  );
}
