import Reveal from './Reveal';
import Label from './Label';
import { faq } from '../data';

/** Common questions, as plain <details> so they work without JavaScript and search engines can read every answer. */
export default function Faq() {
  return (
    <section className="faq sec" id="faq">
      <div className="faq-grid">
        <div className="faq-intro">
          <Reveal><Label>FAQ</Label></Reveal>
          <Reveal as="h2" delay={0.05}>Before you hire me</Reveal>
          <Reveal delay={0.1}>
            <p className="faq-lead">Answers to the questions clients usually ask before a project starts, from prices and payment to formats, languages and tools.</p>
            <div className="faq-ask">
              <span>Still have a question?</span>
              <a className="btn-pill" href="#contact">Ask me directly<span className="arr">↗</span></a>
            </div>
          </Reveal>
        </div>
        <Reveal className="faq-list" delay={0.12}>
          {faq.map((f, i) => (
            <details key={f.q} className="faq-item" open={i === 0}>
              <summary><span className="faq-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><span className="faq-q">{f.q}</span><span className="faq-ic" aria-hidden="true" /></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
