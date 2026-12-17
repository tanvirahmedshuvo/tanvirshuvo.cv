'use client';
import Reveal from './Reveal';
import Label from './Label';
import { jobs } from '../data';

export default function Credits() {
  return (
    <section className="credits sec" id="credits">
      <div className="head-row">
        <Reveal><Label>Experience</Label></Reveal>
        <Reveal as="h2" delay={0.05}>Where I’ve worked</Reveal>
      </div>
      <ol className="jobs">
        {jobs.map((j, i) => (
          <Reveal as="li" key={j.company + j.when} delay={i * 0.04} className={`job${j.freelance ? ' fl' : ''}`}>
            <span className="job-when mono">{j.when}</span>
            <div className="job-main">
              <h3>{j.company}{j.now && <i className="now">Now</i>}</h3>
              <span className="job-role">{j.role} · {j.place}</span>
            </div>
            <p>{j.note}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
