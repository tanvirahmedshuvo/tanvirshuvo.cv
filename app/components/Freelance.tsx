'use client';
import Reveal from './Reveal';
import Label from './Label';
import { links } from '../data';

export default function Freelance() {
  const years = new Date().getFullYear() - 2022;
  return (
    <section className="freelance sec" id="freelance">
      <div className="fl-card">
        <div className="fl-glow" aria-hidden="true" />
        <div className="fl-copy">
          <Reveal><Label>Freelance</Label></Reveal>
          <Reveal as="h2" delay={0.05}>Freelancing on Upwork since 2022</Reveal>
          <Reveal as="p" delay={0.1}>Alongside my full-time studio and brand roles, I take on motion graphics and video editing projects for clients around the world through Upwork: product promos, explainers, reels and social content.</Reveal>
          <Reveal delay={0.15}><a className="btn-pill white" href={links.upwork} target="_blank" rel="noopener" data-cursor="Hire">View my Upwork profile<span className="arr">↗</span></a></Reveal>
        </div>
        <div className="fl-nums">
          <Reveal className="num"><strong>2022</strong><span>Started on Upwork</span></Reveal>
          <Reveal className="num" delay={0.08}><strong>{years}+</strong><span>Years of freelance work</span></Reveal>
          <Reveal className="num" delay={0.16}><strong>Global</strong><span>Clients, worked with remotely</span></Reveal>
        </div>
      </div>
    </section>
  );
}
