'use client';
import Reveal from './Reveal';
import Label from './Label';
import PhotoSlider from './PhotoSlider';

export default function About() {
  return (
    <section className="about sec" id="about">
      <div className="about-grid">
        <div className="about-side">
          <Reveal><Label>About me</Label></Reveal>
          <Reveal delay={0.08}><PhotoSlider /></Reveal>
        </div>
        <div>
          <Reveal as="p" className="about-big">
            Hey, I’m Tanvir Ahmed Shuvo, a motion designer and video editor from Dhaka. I turn products, ideas and brands into videos people actually watch: kinetic type, animated UI, product promos and reels with a clear story and a strong hook.
          </Reveal>
          <Reveal as="p" className="about-small" delay={0.1}>
            I studied Computer Science &amp; Engineering at Daffodil International University, so I bring a technical, problem-solving mindset to every timeline. Full-time at SkyCommerce, and freelancing on Upwork since 2022.
          </Reveal>
          <Reveal className="hero-btns" delay={0.15}>
            <a className="btn-pill" href="#contact">Start a project<span className="arr">↗</span></a>
            <a className="btn-text" href="#work">View my work<span>↘</span></a>
          </Reveal>
        </div>
      </div>
      <div className="facts">
        {[['100%', 'Job Success on Upwork'], ['32+', 'Projects for international clients'], ['3', 'Studio & brand roles'], ['BSc', 'Computer Science & Engineering']].map(([a, b], i) => (
          <Reveal key={b} className="fact" delay={i * 0.06}><strong>{a}</strong><span>{b}</span></Reveal>
        ))}
      </div>
      <Reveal className="edu">
        <div className="edu-k"><Label>Education</Label></div>
        <div className="edu-main">
          <h3>BSc in Computer Science &amp; Engineering</h3>
          <p className="edu-school">Daffodil International University · Dhaka</p>
          <p className="edu-text">
            My degree taught me to think in systems, logic and structure. For my final-year project I trained a neural network (CNN) in Python, TensorFlow and Keras to detect diseases on corn leaves. That background now helps me work fast in After Effects, build clean animated UI, and pick up new tools and AI workflows easily.
          </p>
        </div>
      </Reveal>
    </section>
  );
}
