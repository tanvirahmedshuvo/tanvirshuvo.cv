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
            Making ideas move and stories stand out.
          </Reveal>
          <div className="about-copy">
            <Reveal as="p" delay={0.05}>
              Hey, I’m <strong>Tanvir Ahmed Shuvo</strong>, a Motion Designer, Video Editor, and Graphic Designer based in Dhaka, Bangladesh.
            </Reveal>
            <Reveal as="p" delay={0.08}>
              I turn ideas, products and brands into motion graphics, edited videos, graphic design, animated user interfaces, product promos and social media content. Every piece needs a clear purpose and a story behind it.
            </Reveal>
            <Reveal as="p" delay={0.1}>
              With a background in <strong>Computer Science &amp; Engineering from Daffodil International University</strong>, I come to creative work with an engineer’s habit of breaking problems down.
            </Reveal>
            <Reveal as="p" delay={0.12}>
              Currently working full-time at <strong>SkyCommerce</strong> and freelancing on <strong>Upwork since 2022</strong>, I keep trying new visual styles and helping brands explain their ideas clearly.
            </Reveal>
            <Reveal as="p" className="about-quote" delay={0.14}>
              I want every video to catch attention, get the idea across and stay in people’s heads.
            </Reveal>
          </div>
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
