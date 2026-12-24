'use client';
import type { Scene } from '../case-studies';

/** A scene: its picture and text. Both the picture and the button play the video at the top of the page from that moment. */
export default function SceneShot({ img, alt, w, h, at = '0:00', t, d }: Scene) {
  const [m, s] = at.split(':').map(Number);
  const play = () => dispatchEvent(new CustomEvent('scene', { detail: Math.max(0, m * 60 + s - 1) }));
  return (
    <>
      <div className="cs-shot" onClick={play} data-cursor="Play">
        <img src={img} alt={alt} width={w} height={h} loading="lazy" decoding="async" />
      </div>
      <div>
        <h3>{t}</h3>
        <p>{d}</p>
        <button type="button" className="cs-from" onClick={play} aria-label={`Watch from ${at}: ${t}`}>
          <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor" /></svg>Watch from {at}
        </button>
      </div>
    </>
  );
}
