'use client';
import { useEffect, useRef, useState } from 'react';
import Reveal from './Reveal';
import { count, firstTime } from '../count';
import { track } from '../track';
import { deposit, links, rounds, upwork, upworkReviews, usd } from '../data';

type Way = 'direct' | 'upwork';
// The same five steps for both ways of working; only the contract and the payment differ.
const ways: { id: Way; t: string; d: string; steps: [string, string][] }[] = [
  { id: 'direct', t: 'Directly with me', d: 'For clients who do not come from Upwork or another marketplace.', steps: [
    ['You tell me the project', 'Free. You owe nothing for asking.'],
    ['I send the full price', 'In writing, with what is included and the deadline.'],
    [`We sign, you pay ${deposit}%`, 'We both sign a contract with the price, the work and the deadline.'],
    ['You watch the video', `You see the whole video and can ask for ${rounds} rounds of changes.`],
    [`You approve, then pay ${100 - deposit}%`, 'After the last payment I send the final files.'],
  ] },
  { id: 'upwork', t: 'Through Upwork', d: 'Upwork handles the contract and the payment. If we met on Upwork, we keep working there. That is an Upwork rule.', steps: [
    ['You tell me the project', 'Free. You owe nothing for asking.'],
    ['I send the full price', 'In writing, with what is included and the deadline.'],
    ['You fund it on Upwork', 'You fund the project or milestone before I start. The Upwork contract covers us both, so no other contract is needed.'],
    ['You watch the video', `You see the whole video and can ask for ${rounds} rounds of changes.`],
    ['You approve on Upwork', 'The payment is released to me through Upwork.'],
  ] },
];
const promises = [
  'The price we agree in writing is the price you pay.',
  'You watch the full video before you pay the rest.',
  'I tell you early if anything could change the deadline.',
  'I never share or sell your raw files.',
];
const avg = (upworkReviews.reduce((a, r) => a + r.rating, 0) / upworkReviews.length).toFixed(1);
const cancel = [
  ['You cancel', `If you hired me directly and cancel after I start, I keep the ${deposit}% first payment for the work done.`],
  ['I cancel', 'You get your money back for any work I have not delivered.'],
  ['On Upwork', 'Upwork\u2019s own refund rules apply.'],
];
const rules = [
  ['Rounds of changes', `${rounds} rounds of changes are included. I tell you the price of any extra round before I do it.`],
  ['Changing the plan', 'If you want a new script, length or style after you approved it, we agree on a new price before I do the extra work.'],
  ['Price per minute', 'For YouTube and other editing priced by the minute, I count the finished video, not your raw footage.'],
  ['Your files', 'Send the footage, logo and brand files at the start. Only send material you have the right to use.'],
  ['Deadline', 'The time starts when I have your files and the first payment (on Upwork, when the project is funded). If your feedback comes late, the deadline moves by the same number of days.'],
  ['Cancelling', ''], // its three cases are in `cancel`
  ['Who owns the video', 'The final video is yours to use once it is fully paid.'],
  ['My portfolio', 'I may show the finished video in my portfolio. If it must stay private, tell me before we start.'],
];

const short = [
  [`${deposit}% to start`, 'You pay the rest when you approve the video.'],
  ['A signed contract', 'We both sign it before I start.'],
  ['Or use Upwork', 'Upwork handles the contract and the payment.'],
];
const READ_MS = 10000; // reaching the end faster than this is skipping, not reading

/** Short summary on /pricing/, with every detail in a popup. /pricing/#rules opens the popup directly. */
export default function WorkRules() {
  const pop = useRef<HTMLDialogElement>(null);
  const [id, setId] = useState<Way>('direct');
  const way = ways.find(w => w.id === id)!;
  const jump = (to: string) => {
    const body = pop.current?.querySelector('.wr-pop-body'), el = body?.querySelector(`#wr-${to}`);
    if (!body || !el) return;
    body.scrollBy({ top: el.getBoundingClientRect().top - body.getBoundingClientRect().top - 12, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const end = useRef<HTMLDivElement>(null);

  const open = () => {
    if (!pop.current || pop.current.open) return;
    pop.current.showModal();
    pop.current.querySelector('.wr-pop-body')?.scrollTo(0, 0);
    track('rules_open');
    count('rules', { first: firstTime('rules-opened') });
  };
  const close = () => pop.current?.close();

  useEffect(() => {
    const hash = () => { if (location.hash === '#rules') open(); };
    hash();
    addEventListener('hashchange', hash);
    addEventListener('open-rules', open);
    return () => { removeEventListener('hashchange', hash); removeEventListener('open-rules', open); };
  }, []);

  // "Read to the end": the last line was on screen, and the popup was open long enough to read.
  useEffect(() => {
    const d = pop.current;
    if (!d || !end.current) return;
    let since = 0, timer: ReturnType<typeof setTimeout> | undefined;
    const done = () => { if (d.open && firstTime('rules-read')) { track('rules_read'); count('rulesread'); } };
    const seen = new IntersectionObserver(([e]) => {
      clearTimeout(timer);
      if (e.isIntersecting && d.open) timer = setTimeout(done, Math.max(0, READ_MS - (Date.now() - since)));
    });
    const toggled = new MutationObserver(() => { if (d.open) since = Date.now(); else clearTimeout(timer); });
    toggled.observe(d, { attributeFilter: ['open'] });
    if (d.open) since = Date.now();
    seen.observe(end.current);
    return () => { clearTimeout(timer); seen.disconnect(); toggled.disconnect(); };
  }, []);

  return (
    <section className="wr sec" id="rules">
      <Reveal className="wr-card">
        <h2>How we work together</h2>
        <ul>{short.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul>
        <div className="wr-open">
          <button type="button" className="btn-pill" aria-haspopup="dialog" onClick={open}>Read how we work<span className="arr" aria-hidden="true">↗</span></button>
          <p>2-minute read: payment, changes, deadlines and cancelling.</p>
        </div>
      </Reveal>

      <dialog className="wr-pop" ref={pop} aria-labelledby="wr-pop-h"
        onClick={e => { if (e.target === e.currentTarget) close(); }}
        onClose={() => { if (location.hash === '#rules') history.replaceState(history.state, '', location.pathname + location.search); }}>
        <div className="wr-pop-head">
          <h2 id="wr-pop-h">How we work together</h2>
          <button type="button" className="hg-pop-x" aria-label="Close" onClick={close}>×</button>
        </div>
        <nav className="wr-jump" aria-label="Go to">
          {[['steps', 'Steps'], ['promise', 'Promises'], ['rules', 'Rules'], ['cancel', 'Cancelling']].map(([k, t]) => <button type="button" key={k} onClick={() => jump(k)}>{t}</button>)}
        </nav>
        <div className="wr-pop-body" tabIndex={0} role="region" aria-labelledby="wr-pop-h">
          <div className="wr-both wr-steps" id="wr-steps">
            <div className="wr-pick" role="group" aria-label="How do you want to work?">
              {ways.map(w => <button type="button" key={w.id} aria-pressed={id === w.id} onClick={() => setId(w.id)}>{w.t}</button>)}
            </div>
            <div aria-live="polite">
              <h3 className="sr-only">{way.t}, step by step</h3>
              <p>{way.d}</p>
              <ol key={id}>{way.steps.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ol>
              {id === 'direct' && <p className="wr-eg"><b>Example:</b> for a {usd(100)} project you pay {usd(deposit)} to start and {usd(100 - deposit)} when you approve the video.</p>}
            </div>
          </div>
          <div className="wr-ways wr-trust">
            <div className="wr-way" id="wr-promise">
              <h3>What I promise you</h3>
              <ul>{promises.map(x => <li key={x}>{x}</li>)}</ul>
            </div>
            <div className="wr-way">
              <h3>Check me first</h3>
              <p>You do not have to take my word for it. My Upwork profile is public.</p>
              <dl>
                <div><dt>Job Success score</dt><dd>100%</dd></div>
                <div><dt>Projects on Upwork</dt><dd>{parseInt(upwork.jobs, 10)}+</dd></div>
                <div><dt>Average of {upworkReviews.length} client reviews</dt><dd>{avg} / 5</dd></div>
              </dl>
              <a className="btn-text" href={links.upwork} target="_blank" rel="noopener">See my Upwork profile<span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <div className="wr-both" id="wr-rules">
            <h3>Rules for every project</h3>
            <dl>{rules.map(([a, b]) => <div key={a} id={b ? undefined : 'wr-cancel'}><dt>{a}</dt><dd>{b || <ul className="wr-cancel">{cancel.map(([x, y]) => <li key={x}><b>{x}:</b> {y}</li>)}</ul>}</dd></div>)}</dl>
          </div>
          <div className="wr-end" ref={end}>
            <a className="btn-pill" href="#message" onClick={close}>Tell me about your project<span className="arr" aria-hidden="true">↗</span></a>
          </div>
        </div>
      </dialog>
    </section>
  );
}
