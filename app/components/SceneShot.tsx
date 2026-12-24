'use client';
import type { Scene } from '../case-studies';

const playFrom = (at: string) => {
  const [m, s] = at.split(':').map(Number);
  dispatchEvent(new CustomEvent('scene', { detail: Math.max(0, m * 60 + s - 1) }));
};

/** Plays the video at the top of the page from this moment. */
export function WatchFrom({ at, t }: { at: string; t: string }) {
  return (
    <button type="button" className="cs-from" onClick={() => playFrom(at)} aria-label={`Watch from ${at}: ${t}`}>
      <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor" /></svg>Watch from {at}
    </button>
  );
}

/** A scene: its picture and text. Both the picture and the button play the video from that moment. */
export default function SceneShot({ img, alt, w, h, at = '0:00', t, d }: Scene) {
  return (
    <>
      <div className="cs-shot" onClick={() => playFrom(at)} data-cursor="Play">
        <img src={img} alt={alt} width={w} height={h} loading="lazy" decoding="async" />
      </div>
      <div>
        <h3>{t}</h3>
        <p>{d}</p>
        <WatchFrom at={at} t={t} />
      </div>
    </>
  );
}
