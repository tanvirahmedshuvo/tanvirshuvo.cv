import { stats } from '../data';

const skills = ['Kinetic typography', 'UI animation', 'Logo animation', 'Reels & Shorts', 'Colour grading', 'Sound design', 'Product promos', 'Explainers', 'Storyboarding', 'Animated captions'];

function Row({ words, cls }: { words: string[]; cls: string }) {
  // Two copies side by side; the track moves by half its width, so the loop never shows a seam.
  const all = [...words, ...words];
  return (
    <div className={`rb ${cls}`} aria-hidden="true">
      <div className="rb-track">
        {all.map((w, i) => <span key={i}><i>✦</i>{w}</span>)}
      </div>
    </div>
  );
}

/** Two straight rows of glass tiles, like the hero ring, scrolling in opposite directions; they pause on hover. */
export default function Ribbons() {
  return (
    <div className="ribbons" role="region" aria-label={`Highlights: ${stats.join(', ')}`}>
      <Row words={stats} cls="rb-a" />
      <Row words={skills} cls="rb-b" />
    </div>
  );
}
