import { stats } from '../data';

/** Big ticker of highlights that slides on its own and pauses on hover. */
export default function Ribbons() {
  // Two copies side by side; the track moves by half its width, so the loop never shows a seam.
  const words = [...stats, ...stats];
  return (
    <div className="ticker" role="region" aria-label={`Highlights: ${stats.join(', ')}`}>
      <div className="ticker-track" aria-hidden="true">
        {words.map((w, i) => <span key={i}>{w}<i>✦</i></span>)}
      </div>
    </div>
  );
}
