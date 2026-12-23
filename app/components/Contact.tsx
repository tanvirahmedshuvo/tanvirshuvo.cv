'use client';
import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import Reveal from './Reveal';
import ContactForm from './ContactForm';
import Newsletter from './Newsletter';
import { links } from '../data';

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const reduce = useReducedMotion();
  const copy = async () => {
    try { await navigator.clipboard.writeText(links.email); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    catch { location.href = `mailto:${links.email}`; }
  };
  const socials: [string, string][] = [['Upwork', links.upwork], ['LinkedIn', links.linkedin], ['GitHub', links.github], ['Google Drive', links.drive]];
  return (
    <section className="contact" id="contact">
      <div className="ct-glow" aria-hidden="true" />
      <Reveal className="ct-avatar"><img src="/me-avatar.webp" alt="" width={480} height={489} loading="lazy" decoding="async" /></Reveal>
      <Reveal as="h2" delay={0.05}>Have a project in mind?</Reveal>
      <Reveal className="ct-form" delay={0.08}><ContactForm /></Reveal>
      <Reveal className="ct-btns" delay={0.1}>
        {links.call && <a className="btn-pill" href={links.call} target="_blank" rel="noopener" data-cursor="Book">Book a free call<span className="arr">↗</span></a>}
        <a className="btn-pill white" href={links.upwork} target="_blank" rel="noopener" data-cursor="Hire">Hire me on Upwork<span className="arr">↗</span></a>
      </Reveal>
      <Reveal className="ct-mail" delay={0.15}>
        <span>{links.email}</span>
        <button className="mono" onClick={copy} aria-live="polite">{copied ? 'Copied ✓' : 'Copy'}</button>
      </Reveal>
      <ul className="ct-socials">
        {socials.map(([t, h]) => <li key={t}><a href={h} target="_blank" rel="noopener">{t}<span>↗</span></a></li>)}
      </ul>
      <Reveal delay={0.05}><Newsletter /></Reveal>
      <div className="giant" aria-hidden="true"><motion.span initial={reduce ? false : { y: '100%' }} whileInView={{ y: '0%' }} viewport={{ once: true }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}>MD TANVIR AHMED SHUVO</motion.span></div>
      <footer className="foot">
        <span>© {new Date().getFullYear()} Md Tanvir Ahmed Shuvo</span>
        <span>Motion design &amp; video editing · Dhaka, Bangladesh</span>
        <span className="foot-credit">Music: “Spring Flowers” by <a href="https://keysofmoon.bandcamp.com/track/spring-flowers" target="_blank" rel="noopener noreferrer">Keys of Moon</a></span>
        <a href="#top">Back to top ↑</a>
      </footer>
    </section>
  );
}
