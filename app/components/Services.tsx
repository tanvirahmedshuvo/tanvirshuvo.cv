'use client';
import Reveal from './Reveal';
import Label from './Label';
import { services, serviceTags } from '../data';

export default function Services() {
  return (
    <section className="services sec" id="services">
      <div className="svc-grid">
        <div className="svc-side">
          <Reveal><Label>My services</Label></Reveal>
          <Reveal as="h2" delay={0.05}>How I help brands grow</Reveal>
          <Reveal as="p" delay={0.1} className="muted">From a raw brief to a finished, on-brand video, ready for every platform.</Reveal>
        </div>
        <ol className="svc-list">
          {services.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 0.04} className="svc">
              <span className="svc-n mono">{s.n}</span>
              <div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
                <div className="tags">{serviceTags[s.n].map(t => <span key={t}>{t}</span>)}</div>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
