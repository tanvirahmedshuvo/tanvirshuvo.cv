import Loader from './components/Loader';
import Cursor from './components/Cursor';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Ribbons from './components/Ribbons';
import Work from './components/Work';
import Services from './components/Services';
import Freelance from './components/Freelance';
import Credits from './components/Credits';
import Toolkit from './components/Toolkit';
import About from './components/About';
import Contact from './components/Contact';
import Process from './components/Process';
import { links } from './data';

/** Tells search engines who this site is about. */
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Md Tanvir Ahmed Shuvo',
  alternateName: 'Tanvir Shuvo',
  url: 'https://tanvirshuvo.cv/',
  image: 'https://tanvirshuvo.cv/me-cut.webp',
  jobTitle: 'Motion Designer & Video Editor',
  worksFor: { '@type': 'Organization', name: 'SkyCommerce' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Daffodil International University' },
  address: { '@type': 'PostalAddress', addressLocality: 'Dhaka', addressCountry: 'BD' },
  knowsAbout: ['Video ads', 'Motion graphics', 'Video editing', 'Short-form video', 'Adobe After Effects', 'Adobe Premiere Pro'],
  sameAs: [links.upwork, links.linkedin, links.github],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <Loader />
      <Cursor />
      <Nav />
      <main>
        <Hero />
        <Ribbons />
        <About />
        <Work />
        <Services />
        <Process />
        <Freelance />
        <Credits />
        <Toolkit />
        <Contact />
      </main>
    </>
  );
}
