import Loader from './components/Loader';
import Cursor from './components/Cursor';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Ribbons from './components/Ribbons';
import CaseStudies from './components/CaseStudies';
import Work from './components/Work';
import HookTeaser from './components/HookTeaser';
import Services from './components/Services';
import Freelance from './components/Freelance';
import Credits from './components/Credits';
import Toolkit from './components/Toolkit';
import About from './components/About';
import Contact from './components/Contact';
import Reviews from './components/Reviews';
import Process from './components/Process';
import Timeline from './components/Timeline';
import Faq from './components/Faq';
import { links, faq, showreel, clickToEdit, redDot } from './data';

/** Tells search engines who this site is about and what he offers. */
const base = 'https://tanvirahmedshuvo.com';
const graph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': base + '/#website',
      url: base + '/',
      name: 'Md Tanvir Ahmed Shuvo',
      alternateName: ['Tanvir Shuvo', 'Tanvir Shuvo portfolio'],
      inLanguage: 'en',
      publisher: { '@id': base + '/#person' },
    },
    {
      '@type': 'ProfilePage',
      '@id': base + '/#profile',
      url: base + '/',
      name: 'Md Tanvir Ahmed Shuvo | Motion Designer & Video Editor',
      isPartOf: { '@id': base + '/#website' },
      mainEntity: { '@id': base + '/#person' },
    },
    {
      '@type': 'Person',
      '@id': base + '/#person',
      name: 'Md Tanvir Ahmed Shuvo',
      alternateName: 'Tanvir Shuvo',
      url: base + '/',
      image: base + '/me-blazer-v2.webp',
      jobTitle: ['Motion Designer', 'Video Editor', 'Graphic Designer'],
      description: 'Motion designer and video editor in Dhaka, Bangladesh, producing video ads, YouTube videos, motion graphics, SaaS and product promos and short-form reels for clients worldwide.',
      worksFor: { '@type': 'Organization', name: 'SkyCommerce' },
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'Daffodil International University' },
      address: { '@type': 'PostalAddress', addressLocality: 'Dhaka', addressCountry: 'BD' },
      knowsLanguage: ['en', 'bn'],
      knowsAbout: ['Motion design', 'Motion graphics', 'Video editing', 'Video ads', 'SaaS promo videos', 'Product promo videos', 'Explainer videos', 'YouTube video editing', 'Long-form video editing', 'Short-form video', 'UI animation', 'Adobe After Effects', 'Adobe Premiere Pro', 'DaVinci Resolve'],
      sameAs: [links.upwork, links.linkedin, links.github],
    },
    {
      '@type': 'ProfessionalService',
      '@id': base + '/#service',
      name: 'Tanvir Shuvo: Motion Design & Video Editing',
      url: base + '/',
      image: base + '/og.jpg',
      description: 'Freelance motion design and video editing: video ads, motion graphics, SaaS and product promos, explainer videos, YouTube and long-form videos and short-form reels.',
      founder: { '@id': base + '/#person' },
      address: { '@type': 'PostalAddress', addressLocality: 'Dhaka', addressCountry: 'BD' },
      areaServed: 'Worldwide',
      availableLanguage: ['English', 'Bengali'],
      serviceType: ['Motion design', 'Video editing', 'Video ads', 'Motion graphics', 'Explainer videos', 'YouTube video editing', 'Long-form video editing', 'Short-form video editing'],
      sameAs: [links.upwork],
    },
    {
      '@type': 'VideoObject',
      '@id': base + '/#red-dot',
      name: 'One red dot: motion graphics intro by Md Tanvir Ahmed Shuvo',
      description: redDot.blurb,
      thumbnailUrl: base + redDot.poster,
      contentUrl: base + redDot.src,
      uploadDate: '2026-12-26T12:00:00+06:00',
      duration: 'PT36S',
      creator: { '@id': base + '/#person' },
    },
    {
      '@type': 'VideoObject',
      '@id': base + '/#click-to-edit',
      name: 'Click to edit: portfolio promo by Md Tanvir Ahmed Shuvo',
      description: clickToEdit.blurb,
      thumbnailUrl: base + clickToEdit.poster,
      contentUrl: base + clickToEdit.src,
      uploadDate: '2026-12-24T12:00:00+06:00',
      duration: 'PT32S',
      creator: { '@id': base + '/#person' },
    },
    {
      '@type': 'VideoObject',
      '@id': base + '/#showreel',
      name: 'Showreel 2026: Md Tanvir Ahmed Shuvo, motion designer & video editor',
      description: showreel.blurb,
      thumbnailUrl: base + showreel.poster,
      contentUrl: base + showreel.src,
      uploadDate: '2026-12-21T12:00:00+06:00',
      duration: 'PT32S',
      creator: { '@id': base + '/#person' },
    },
    {
      '@type': 'FAQPage',
      '@id': base + '/#faq',
      mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }} />
      <Loader />
      <Cursor />
      <Nav />
      <main id="main">
        <Hero />
        <Ribbons />
        <About />
        <Work />
        <CaseStudies />
        <HookTeaser />
        <Services />
        <Process />
        <Timeline />
        <Freelance />
        <Credits />
        <Reviews />
        <Toolkit />
        <Faq />
        <Contact />
      </main>
    </>
  );
}
