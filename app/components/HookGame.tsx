'use client';
import { useEffect, useRef, useState } from 'react';
import Label from './Label';
import { rounds } from '../hook-data';
import { track } from '../track';

const URL_ = 'https://tanvirahmedshuvo.com/hook-game/';
/** Adds one to the private play counter (/game-stats/). The game never waits for it. */
function count(event: 'start' | 'finish' | 'share', extra: Record<string, number | boolean> = {}) {
  if (navigator.webdriver) return; // automated tests are not players
  fetch('/api/game', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ event, ...extra }) }).catch(() => {});
}
/** True the first time this browser plays, so people can be counted apart from replays. */
function firstPlay() {
  try { if (localStorage.getItem('hook-played')) return false; localStorage.setItem('hook-played', '1'); return true; } catch { return false; }
}
type Clip = 'a' | 'b'; // a = the real opening
const verdict = (s: number) => s === 5 ? ['Perfect eye', 'You think like an editor. Nothing gets past you.']
  : s >= 3 ? ['Sharp eye', s === 4 ? 'You know what makes people stop. Only one opening fooled you.' : 'You know what makes people stop. Two openings fooled you.']
  : ['The openings fooled you', 'Good hooks are hard to spot. Read the tips below and try again.'];

/** Plays a round: two muted 3-second clips from one video, tap the one that really opens it. */
export default function HookGame() {
  const [step, setStep] = useState(-1); // -1 = intro, rounds.length = result
  const [sides, setSides] = useState<Clip[][]>([]);
  const [picks, setPicks] = useState<Clip[]>([]);
  const [playing, setPlaying] = useState(true);
  const [shared, setShared] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const after = useRef<HTMLDivElement>(null);
  const pop = useRef<HTMLDialogElement>(null);

  const r = rounds[step];
  const pick = picks[step];
  const score = picks.filter(p => p === 'a').length;
  const done = step === rounds.length;

  const start = () => {
    setSides(rounds.map(() => (Math.random() < 0.5 ? ['a', 'b'] : ['b', 'a'])));
    setPicks([]); setShared(''); setStep(0);
    setPlaying(!matchMedia('(prefers-reduced-motion: reduce)').matches);
    track('hook_game_start');
    count('start', { first: firstPlay() });
  };
  const choose = (c: Clip) => { if (!pick) setPicks([...picks, c]); };
  const next = () => {
    if (step === rounds.length - 1) { track('hook_game_finish', { score }); count('finish', { score }); }
    setStep(step + 1);
  };

  // New screen: bring its top into view and move the keyboard / screen reader there.
  useEffect(() => {
    if (step < 0) return;
    head.current?.focus({ preventScroll: true });
    box.current?.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior });
  }, [step]);
  // Game over: let the score land first, then offer the two next steps.
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => { if (!pop.current?.open) pop.current?.showModal(); }, 1100);
    return () => clearTimeout(t);
  }, [done]);
  // Answer given: show the explanation (it can be below the fold on phones).
  useEffect(() => {
    if (!pick) return;
    after.current?.focus({ preventScroll: true });
    after.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [pick]);
  useEffect(() => {
    box.current?.querySelectorAll('video').forEach(v => { if (playing) v.play().catch(() => {}); else v.pause(); });
  }, [playing, step]);

  const text = `I spotted ${score} of ${rounds.length} hooks in Tanvir's game. Can you beat me?`;
  const share = async () => {
    track('hook_game_share', { score });
    count('share');
    if (navigator.share) { try { await navigator.share({ title: 'Can you spot the hook?', text, url: URL_ }); } catch { /* closed */ } return; }
    try { await navigator.clipboard.writeText(`${text} ${URL_}`); setShared('Copied. Paste it anywhere.'); }
    catch { setShared(URL_); }
  };

  return (
    <section className="hg sec" ref={box} aria-label="Spot the hook game">
      {step < 0 && (
        <div className="hg-intro">
          <Label>A 1-minute game</Label>
          <h1>Can you spot the hook?</h1>
          <p>The first 3 seconds decide if people watch or scroll. Here are 5 of my videos with two possible openings each. <b>Tap the one I really opened with.</b></p>
          <button type="button" className="btn-pill" onClick={start}>Start the game<span className="arr" aria-hidden="true">↗</span></button>
          <span className="hg-note mono">5 rounds · no sound needed</span>
          <div className="hg-fan" aria-hidden="true">
            {['2b', '4a', '5b'].map(n => <img key={n} src={`/hook/${n}.webp`} alt="" width={480} height={854} />)}
          </div>
        </div>
      )}

      {r && (
        <div className={`hg-round${pick ? ' answered' : ''}`}>
          <div className="hg-bar">
            <ol className="hg-dots" aria-label={`Round ${step + 1} of ${rounds.length}, score ${score}`}>
              {rounds.map((x, i) => <li key={x.n} className={picks[i] ? (picks[i] === 'a' ? 'ok' : 'no') : i === step ? 'cur' : ''} />)}
            </ol>
            <span className="mono">{step + 1} / {rounds.length}</span>
            <button type="button" className="hg-pause" onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}<span className="sr-only"> clips</span></button>
          </div>
          <h1 ref={head} tabIndex={-1}>Which one opens the video?</h1>
          <p className="hg-goal">{r.goal}</p>
          <div className="hg-pair">
            {sides[step].map((c, i) => (
              <button type="button" key={`${step}${c}`} aria-disabled={!!pick || undefined} onClick={() => choose(c)}
                aria-label={`Opening ${'AB'[i]}: ${c === 'a' ? r.real : r.other}${pick ? (c === 'a' ? ' This is the real opening.' : ' This comes later in the video.') : ''}`}
                className={`hg-clip${pick ? (c === 'a' ? ' real' : ' later') : ''}${pick === c ? ' mine' : ''}`}>
                <video src={`/hook/${r.n}${c}.mp4`} poster={`/hook/${r.n}${c}.webp`} muted loop playsInline autoPlay={playing} preload="auto" aria-hidden="true" />
                <span className="hg-tag mono">{pick ? (c === 'a' ? '✓ Real' : 'Later') : 'AB'[i]}</span>
                {pick === c && <span className="hg-mine mono">Your pick</span>}
              </button>
            ))}
          </div>
          {!pick && <p className="hg-hint">Tap A or B</p>}
          {pick && (
            <div className="hg-after" ref={after} tabIndex={-1}>
              <h2>{pick === 'a' ? 'You spotted it' : 'Not this one'}</h2>
              <p>{r.why}</p>
              <p className="hg-tip"><b>Use it:</b> {r.tip}</p>
              <button type="button" className="btn-pill" onClick={next}>{step === rounds.length - 1 ? 'See my score' : 'Next round'}<span className="arr" aria-hidden="true">↗</span></button>
            </div>
          )}
        </div>
      )}
      {r && rounds[step + 1] && <div hidden>{(['a', 'b'] as const).map(c => <link key={rounds[step + 1].n + c} rel="prefetch" href={`/hook/${rounds[step + 1].n}${c}.mp4`} />)}</div>}

      {done && (
        <div className="hg-done">
          <dialog className="hg-pop" ref={pop} aria-labelledby="hg-pop-h" onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
            <div className="hg-pop-in">
              <span className="hg-pop-score" aria-hidden="true">{score}<i>/{rounds.length}</i></span>
              <h2 id="hg-pop-h">{score === rounds.length ? 'Can your friend get 5 out of 5 too?' : score < 2 ? 'Can your friend do better?' : `Can your friend beat ${score} out of ${rounds.length}?`}</h2>
              <p>Send them the game, or have a look at the rest of my work.</p>
              <button type="button" className="btn-pill" onClick={share}>Share with a friend<span className="arr" aria-hidden="true">↗</span></button>
              <a className="hg-pause big" href="/" onClick={() => track('hook_game_to_site', { score })}>Go to the main site</a>
              <p className="hg-pop-note" role="status">{shared}</p>
              <button type="button" className="hg-pop-x" aria-label="Close" onClick={() => pop.current?.close()}>×</button>
            </div>
          </dialog>
          <span className="hg-score" aria-hidden="true">{score}<i>/{rounds.length}</i></span>
          <h1 ref={head} tabIndex={-1}><span className="sr-only">You got {score} of {rounds.length}. </span>{verdict(score)[0]}</h1>
          <p>{verdict(score)[1]}</p>
          <div className="hg-acts">
            <button type="button" className="btn-pill" onClick={share}>Challenge a friend<span className="arr" aria-hidden="true">↗</span></button>
            <button type="button" className="hg-pause big" onClick={start}>Play again</button>
          </div>
          <p className="hg-shared" role="status">{shared}</p>
          <ul className="hg-recap">
            {rounds.map((x, i) => (
              <li key={x.n}>
                <a href={`/videos/${x.slug}/`}>
                  <img src={`/hook/${x.n}a.webp`} alt="" width={480} height={854} loading="lazy" />
                  <span><b>{x.name}</b>{x.tip}<em className={picks[i] === 'a' ? 'ok' : ''}>{picks[i] === 'a' ? 'You spotted it' : 'It fooled you'} · watch the full video</em></span>
                </a>
              </li>
            ))}
          </ul>
          <div className="hg-cta">
            <h2>Want an opening like these for your video?</h2>
            <a className="btn-pill" href="#contact">Start a project<span className="arr" aria-hidden="true">↗</span></a>
          </div>
        </div>
      )}
    </section>
  );
}
