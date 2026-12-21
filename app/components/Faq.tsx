import Reveal from './Reveal';
import Label from './Label';
import { faq } from '../data';

/** Common questions, as plain <details> so they work without JavaScript and search engines can read every answer. */
export default function Faq() {
  return (
    <section className="faq sec" id="faq">
      <div className="head-row">
        <Reveal><Label>FAQ</Label></Reveal>
        <Reveal as="h2" delay={0.05}>Before you hire me</Reveal>
      </div>
      <div className="faq-grid">
      <Reveal className="faq-side-wrap" delay={0.1}><aside className="faq-side">
        <p className="faq-side-k">Quick answers</p>
        <p className="faq-side-t">Everything clients usually ask before we start: what I make, formats, languages, process and tools.</p>
        <ul className="faq-side-facts">
          <li><b>100%</b><span>Job Success on Upwork</span></li>
          <li><b>32+</b><span>Upwork jobs done</span></li>
          <li><b>2022</b><span>Freelancing since</span></li>
        </ul>
        <p className="faq-side-q">Still have a question?</p>
        <a className="btn-pill" href="#contact">Ask me directly<span className="arr">↗</span></a>
      </aside></Reveal>
      <div className="faq-list">
        {faq.map((f, i) => (
          <details key={f.q} className="faq-item" open={i === 0}>
            <summary><span className="faq-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><span className="faq-q">{f.q}</span><span className="faq-ic" aria-hidden="true" /></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
      </div>
    </section>
  );
}
