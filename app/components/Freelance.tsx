'use client';
import Reveal from './Reveal';
import Label from './Label';
import { links, upwork } from '../data';

export default function Freelance() {
  return (
    <section className="freelance sec" id="freelance">
      <div className="fl-card">
        <div className="fl-glow" aria-hidden="true" />
        <div className="fl-copy">
          <Reveal><Label>Freelance</Label></Reveal>
          <Reveal as="h2" delay={0.05}>Freelancing on Upwork since 2022</Reveal>
          <Reveal as="p" delay={0.08} className="fl-title">“{upwork.title}”</Reveal>
          <Reveal as="p" delay={0.1}>Alongside my full-time studio and brand roles, I take on motion graphics and video editing projects through Upwork for a growing list of international clients: short-form content, ads, reels, product promos and social media videos.</Reveal>
          <Reveal delay={0.15}><a className="btn-pill white" href={links.upwork} target="_blank" rel="noopener" data-cursor="Hire">View my Upwork profile<span className="arr">↗</span></a></Reveal>
        </div>
        <div className="fl-nums">
          <Reveal className="num"><strong>{upwork.jss}</strong><span>Job Success score</span></Reveal>
          <Reveal className="num" delay={0.06}><strong>{upwork.jobs}</strong><span>Jobs on Upwork</span></Reveal>
          <Reveal className="num" delay={0.12}><strong>{upwork.hours}</strong><span>Hours billed</span></Reveal>
          <Reveal className="num" delay={0.18}><strong>Global</strong><span>International clients</span></Reveal>
        </div>
      </div>
    </section>
  );
}
