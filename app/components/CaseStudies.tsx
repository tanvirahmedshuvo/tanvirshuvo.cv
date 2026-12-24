import Reveal from './Reveal';
import Label from './Label';
import { caseStudies } from '../case-studies';

/** Cards that open the case study pages. `as` keeps the heading order right on each page. */
export function CaseCards({ as: H = 'h3', except }: { as?: 'h2' | 'h3'; except?: string }) {
  return (
    <ul className={`csh-grid${except ? ' two' : ''}`}>
      {caseStudies.filter(c => c.slug !== except).map((c, i) => (
        <Reveal as="li" key={c.slug} delay={i * 0.06}>
          <a className="csh-card" href={`/case-studies/${c.slug}/`} data-cursor="Read">
            <span className="csh-img"><img src={c.card.img} alt="" width={1280} height={720} loading="lazy" decoding="async" /></span>
            <H className="csh-name">{c.name}</H>
            <p>{c.card.line}</p>
            <span className="csh-go">Read the case study<span aria-hidden="true">→</span></span>
          </a>
        </Reveal>
      ))}
    </ul>
  );
}

/** Homepage section. */
export default function CaseStudies() {
  return (
    <section className="csh sec" id="case-studies">
      <div className="head-row">
        <Reveal><Label>Case studies</Label></Reveal>
        <Reveal as="h2" delay={0.05}>How I made them</Reveal>
      </div>
      <CaseCards />
    </section>
  );
}
