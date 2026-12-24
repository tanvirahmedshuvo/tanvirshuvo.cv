'use client';
import { useEffect, useRef, useState } from 'react';

/** A video under its thumbnail. The browser's own controls would cover the thumbnail's text, so they show once it plays. */
export default function CoverVideo({ src, cover, title, length }: { src: string; cover: string; title: string; length: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const play = () => {
    setOn(true);
    const v = video.current;
    if (!v) return;
    v.focus({ preventScroll: true });
    v.play().catch(() => { /* the visitor can still press play in the controls */ });
  };
  // A scene further down the page asks for its own moment (SceneShot).
  useEffect(() => {
    const jump = (e: Event) => {
      const v = video.current, at = (e as CustomEvent<number>).detail;
      if (!v) return;
      setOn(true);
      const go = () => { v.currentTime = at; };
      if (v.readyState >= 1) go(); else v.addEventListener('loadedmetadata', go, { once: true });
      v.play().catch(() => { /* the visitor can press play in the controls */ });
      v.focus({ preventScroll: true });
      v.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    };
    addEventListener('scene', jump);
    return () => removeEventListener('scene', jump);
  }, []);
  return (
    <>
      <video ref={video} src={src} poster={cover} controls={on} playsInline preload="metadata" width={1280} height={720} tabIndex={on ? 0 : -1} aria-label={`${title} video`} />
      {!on && (
        <button type="button" className="cv" onClick={play} aria-label={`Play the ${title} video, ${length}`} data-cursor="Play">
          <img src={cover} alt="" width={1600} height={900} fetchPriority="high" />
          <span className="cv-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M8 5.2v13.6a.8.8 0 0 0 1.22.68l11-6.8a.8.8 0 0 0 0-1.36l-11-6.8A.8.8 0 0 0 8 5.2z" fill="currentColor" /></svg></span>
        </button>
      )}
    </>
  );
}
