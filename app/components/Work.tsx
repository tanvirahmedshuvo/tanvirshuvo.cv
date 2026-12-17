'use client';
import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import Reveal from './Reveal';
import Label from './Label';
import { links } from '../data';

export default function Work() {
  const box = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: box, offset: ['start end', 'center center'] });
  const scale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0.8, 1]);
  const rotateX = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 18, 0]);

  const play = () => { const v = vid.current; if (!v) return; v.controls = true; setPlaying(true); v.play().catch(() => {}); };

  return (
    <section className="work sec" id="work">
      <div className="head-row">
        <Reveal><Label>Some recent work</Label></Reveal>
        <Reveal as="h2" delay={0.05}>Selected work that moves people</Reveal>
      </div>

      <div className="persp">
        <motion.div ref={box} className="reel" style={{ scale, rotateX }}>
          <video ref={vid} preload="metadata" playsInline poster="/work/proofwp.webp" src="/work/proofwp.mp4" />
          {!playing && (
            <button className="reel-play" onClick={play} data-cursor="Play" aria-label="Play the ProofWP product video">
              <span className="reel-btn"><span className="tri" /></span>
              <span className="reel-title" aria-hidden="true">ProofWP</span>
            </button>
          )}
        </motion.div>
      </div>

      <div className="work-meta">
        <Reveal>
          <h3>ProofWP — photo &amp; video reviews for WooCommerce</h3>
          <p>A launch video for a WooCommerce plugin that collects photo and video reviews. Kinetic type, animated UI mock-ups, review-card walls and a growth chart explain the product in under a minute.</p>
          <div className="tags"><span>Motion graphics</span><span>UI animation</span><span>SaaS promo</span><span>0:55 · 16:9</span></div>
        </Reveal>
        <Reveal delay={0.1}>
          <a className="more-card" href={links.drive} target="_blank" rel="noopener" data-cursor="Open">
            <span className="more-k">More work</span>
            <span className="more-t">Promos, reels and motion graphics in full quality on Google Drive</span>
            <span className="arr big">↗</span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}
