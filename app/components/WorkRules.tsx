import Reveal from './Reveal';
import { deposit, links, rounds, upwork, upworkReviews } from '../data';

const ways = [
  { t: 'Through Upwork', d: 'Upwork handles the contract and the payment.', list: [
    'The Upwork contract covers us both, so no other contract is needed.',
    'You fund the project or milestone on Upwork before I start.',
    'If we met on Upwork, we keep working there. That is an Upwork rule.',
  ] },
  { t: 'Directly with me', d: 'For clients who find me outside a marketplace.', list: [
    `You pay at least ${deposit}% of the project price before I start.`,
    'We both sign a contract with the price, the work and the deadline.',
    'You pay the rest when you approve the video, before I send the final files.',
  ] },
];
const steps = [
  ['You tell me the project', 'Free. You owe nothing for asking.'],
  ['I send the full price', 'In writing, with what is included and the deadline.'],
  ['We sign, you pay the first part', `Both of us sign the contract. You pay ${deposit}%.`],
  ['You watch the video', `You see the whole video and can ask for ${rounds} rounds of changes.`],
  ['You approve, then pay the rest', `You pay the other ${100 - deposit}% and I send the final files.`],
];
const promises = [
  'The price we agree in writing is the price you pay.',
  'You watch the full video before you pay the rest.',
  'I tell you early if anything could change the deadline.',
  'I never share or sell your raw files.',
  'If I cancel, you get your money back for any work I have not delivered.',
];
const avg = (upworkReviews.reduce((a, r) => a + r.rating, 0) / upworkReviews.length).toFixed(1);
const rules = [
  ['Changes', `${rounds} rounds of changes are included. I tell you the price of any extra round before I do it.`],
  ['A new idea', 'If the script, length or style changes after you approve it, we agree on a new price first.'],
  ['Your files', 'You send the footage, logo and brand files at the start. Please only send material you have the right to use.'],
  ['Deadline', 'The time starts when I have your files and the first payment. If feedback comes late, the deadline moves by the same time.'],
  ['Cancelling', `Working directly: if you cancel after I start, the ${deposit}% first payment covers the work done and is not returned. If I cancel, I return the money for any work I have not delivered. On Upwork, Upwork\u2019s own refund rules apply.`],
  ['Who owns it', 'The final video is yours to use once it is fully paid.'],
  ['My portfolio', 'I may show the finished video in my portfolio. If it must stay private, tell me before we start.'],
];

/** The rules for working together, on the /pricing/ page. */
export default function WorkRules() {
  return (
    <section className="wr sec" id="rules">
      <Reveal as="h2">How we work together</Reveal>
      <div className="wr-ways">
        {ways.map((w, i) => (
          <Reveal key={w.t} className="wr-way" delay={i * 0.06}>
            <h3>{w.t}</h3>
            <p>{w.d}</p>
            <ol>{w.list.map(x => <li key={x}>{x}</li>)}</ol>
          </Reveal>
        ))}
      </div>
      <Reveal className="wr-both wr-steps">
        <h3>Working directly, step by step</h3>
        <ol>{steps.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ol>
      </Reveal>
      <div className="wr-ways wr-trust">
        <Reveal className="wr-way">
          <h3>What I promise you</h3>
          <ul>{promises.map(x => <li key={x}>{x}</li>)}</ul>
        </Reveal>
        <Reveal className="wr-way" delay={0.06}>
          <h3>Check me first</h3>
          <p>You do not have to take my word for it. My Upwork profile is public.</p>
          <dl>
            <div><dt>Job Success score</dt><dd>100%</dd></div>
            <div><dt>Projects on Upwork</dt><dd>{parseInt(upwork.jobs, 10)}+</dd></div>
            <div><dt>Average of {upworkReviews.length} client reviews</dt><dd>{avg} / 5</dd></div>
          </dl>
          <a className="btn-pill" href={links.upwork} target="_blank" rel="noopener">See my Upwork profile<span className="arr" aria-hidden="true">↗</span></a>
        </Reveal>
      </div>
      <Reveal className="wr-both">
        <h3>Rules for every project</h3>
        <dl>{rules.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
      </Reveal>
    </section>
  );
}
