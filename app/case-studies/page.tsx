import type { Metadata } from 'next';
import Cursor from '../components/Cursor';
import Nav from '../components/Nav';
import Contact from '../components/Contact';
import Label from '../components/Label';
import { CaseCards } from '../components/CaseStudies';
import { caseStudies } from '../case-studies';

const base = 'https://tanvirahmedshuvo.com';
const title = 'Motion design & video case studies';
const description = 'Case studies of my motion design work: launch videos and explainer ads for ProofWP, DS POS and ReelsWP, taken apart scene by scene.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/case-studies/' },
  openGraph: { title, description, url: base + '/case-studies/', siteName: 'Md Tanvir Ahmed Shuvo', type: 'website',
    images: [{ url: '/og-proofwp.jpg', width: 1200, height: 630, alt: 'A scene from the ProofWP video' }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-proofwp.jpg'] },
};

const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'CollectionPage', name: title, description, url: base + '/case-studies/',
      mainEntity: { '@type': 'ItemList', itemListElement: caseStudies.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.title, url: `${base}/case-studies/${c.slug}/` })) } },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: base + '/' },
      { '@type': 'ListItem', position: 2, name: 'Case studies', item: base + '/case-studies/' },
    ] },
  ],
};

export default function CaseStudiesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Cursor />
      <Nav home={false} page="/case-studies/" />
      <main id="main">
        <section className="sv sec csi">
          <nav className="vw-crumbs mono" aria-label="Breadcrumb">
            <a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">Case studies</span>
          </nav>
          <header>
            <Label>Case studies</Label>
            <h1>How I made them</h1>
            <p className="sv-lead">Three product videos, scene by scene. I made all of each one myself, from the script and storyboard to the voice, animation and sound design.</p>
          </header>
          <CaseCards as="h2" />
        </section>
        <Contact />
      </main>
    </>
  );
}
