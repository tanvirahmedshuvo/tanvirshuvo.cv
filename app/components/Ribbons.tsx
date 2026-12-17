import { stats } from '../data';

const skills = ['Motion graphics', 'Video editing', 'Kinetic typography', 'UI animation', 'Video ads', 'Reels & Shorts', 'Colour grading', 'Sound design', 'Product promos', 'Explainers'];

function Row({ words, cls }: { words: string[]; cls: string }) {
  // Two copies side by side; the track moves by half its width, so the loop never shows a seam.
  const all = [...words, ...words];
  return (
    <div className={`rb ${cls}`} aria-hidden="true">
      <div className="rb-track">
        {all.map((w, i) => <span key={i} className={i % 2 ? 'o' : ''}>{w}<i>✦</i></span>)}
      </div>
    </div>
  );
}

/** Two crossing ribbons that scroll in opposite directions; they pause on hover. */
export default function Ribbons() {
  return (
    <div className="ribbons" role="region" aria-label={`Highlights: ${stats.join(', ')}`}>
      <Row words={stats} cls="rb-a" />
      <Row words={skills} cls="rb-b" />
    </div>
  );
}
