import Label from './Label';
import Reveal from './Reveal';

/** Homepage strip that invites visitors into the "Spot the hook" game. */
export default function HookTeaser() {
  return (
    <section className="hgt" aria-labelledby="hgt-h">
      <Reveal className="hgt-in">
        <div className="hgt-txt">
          <Label>A 1-minute game</Label>
          <h2 id="hgt-h">Can you spot the hook?</h2>
          <p>Two openings from one video. Only one is the real first 3 seconds. Can you get 5 out of 5?</p>
          <a className="btn-pill" href="/hook-game/">Play the game<span className="arr" aria-hidden="true">↗</span></a>
        </div>
        <div className="hgt-pics" aria-hidden="true">
          <span><img src="/hook/3b.webp" alt="" width={480} height={854} loading="lazy" /><i>A</i></span>
          <span><img src="/hook/3a.webp" alt="" width={480} height={854} loading="lazy" /><i>B</i></span>
        </div>
      </Reveal>
    </section>
  );
}
