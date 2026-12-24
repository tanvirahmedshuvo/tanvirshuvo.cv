import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Cursor from '../../components/Cursor';
import Nav from '../../components/Nav';
import Contact from '../../components/Contact';
import Label from '../../components/Label';
import { reels, works } from '../../data';
import { servicePages } from '../../service-pages';
import { caseStudies } from '../../case-studies';
import { keepWords } from '../../text';

const base = 'https://tanvirahmedshuvo.com';
const all = [...works.map(item => ({ item, vertical: false })), ...reels.map(item => ({ item, vertical: true }))];

export const dynamicParams = false;
export const generateStaticParams = () => servicePages.map(s => ({ slug: s.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = servicePages.find(x => x.slug === slug);
  if (!s) return {};
  const url = `/services/${s.slug}/`;
  return {
    title: { absolute: s.title },
    description: s.description,
    alternates: { canonical: url },
    openGraph: { title: s.title, description: s.description, url: base + url, siteName: 'Md Tanvir Ahmed Shuvo', type: 'website',
      images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Md Tanvir Ahmed Shuvo, motion designer and video editor' }] },
    twitter: { card: 'summary_large_image', title: s.title, description: s.description, images: ['/og.jpg'] },
  };
}

export default async function Service({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = servicePages.find(x => x.slug === slug);
  if (!s) notFound();
  const url = `${base}/services/${s.slug}/`;
  const videos = s.videos.map(v => all.find(x => x.item.slug === v)!);
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Service', '@id': url + '#service', name: s.name, serviceType: s.name, description: s.description, url, areaServed: 'Worldwide',
        provider: { '@type': 'Person', '@id': base + '/#person', name: 'Md Tanvir Ahmed Shuvo', url: base + '/' },
        ...(s.amount ? { offers: { '@type': 'Offer', price: s.amount, priceCurrency: 'USD', url: base + '/pricing/',
          ...(s.unit ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: s.amount, priceCurrency: 'USD', unitCode: s.unit } } : {}) } } : {}) },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: base + '/' },
        { '@type': 'ListItem', position: 2, name: s.name, item: url },
      ] },
      { '@type': 'FAQPage', mainEntity: s.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Cursor />
      <Nav home={false} page="/services/" />
      <main id="main">
        <article className="sv sec">
          <nav className="vw-crumbs mono" aria-label="Breadcrumb">
            <a href="/">Home</a><span aria-hidden="true">/</span><a href="/#services">Services</a><span aria-hidden="true">/</span><span aria-current="page">{s.name}</span>
          </nav>
          <header className="sv-head">
            <div>
              <Label>Service</Label>
              <h1>{s.h1}</h1>
              <p className="sv-lead">{keepWords(s.lead)}</p>
              <div className="vw-btns">
                <a className="btn-pill" href="#contact">Start a project<span className="arr" aria-hidden="true">↗</span></a>
                <a className="btn-text" href="#samples">See samples<span aria-hidden="true">↘</span></a>
              </div>
            </div>
            <aside className="sv-price" aria-label="Price">
              <span className="mono">Price</span>
              <p className="sv-amount">{s.price}</p>
              <p>{s.priceNote}</p>
              <a className="btn-pill white" href="/pricing/">Calculate your price<span className="arr" aria-hidden="true">↗</span></a>
            </aside>
          </header>

          <section className="sv-block" aria-labelledby="sv-get">
            <h2 id="sv-get">What you get</h2>
            <ul className="sv-cards">{s.get.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{keepWords(d)}</p></li>)}</ul>
          </section>

          <section className="sv-block" id="samples" aria-labelledby="sv-samples">
            <div className="vw-more-head">
              <h2 id="sv-samples">Samples</h2>
              <a className="btn-text" href="/videos/">See all videos <span aria-hidden="true">→</span></a>
            </div>
            <p className="sv-note">{s.videosNote}</p>
            <ul className={`vw-rel sv-rel n${videos.length}`}>
              {videos.map(({ item: r, vertical: rv }) => (
                <li key={r.slug}>
                  <a href={`/videos/${r.slug}/`} className="vw-rel-a">
                    <span className={`vw-rel-img${rv ? ' tall' : ''}`}>
                      <img src={r.poster} alt="" loading="lazy" width={rv ? 540 : 1280} height={rv ? 960 : 720} />
                      <span className="card-len mono" aria-hidden="true">{r.length}</span>
                    </span>
                    <span className="vw-rel-t">{r.title}</span>
                    <span className="vw-rel-c">{r.client}</span>
                  </a>
                </li>
              ))}
            </ul>
            {caseStudies.some(c => c.service === s.slug) && <p className="sv-cases"><span>Case studies:</span>{caseStudies.filter(c => c.service === s.slug).map(c => <a key={c.slug} href={`/case-studies/${c.slug}/`}>{c.name}</a>)}</p>}
          </section>

          <section className="sv-block" aria-labelledby="sv-how">
            <h2 id="sv-how">How it works</h2>
            <ol className="sv-cards sv-steps">{s.steps.map(([t, d], i) => <li key={t}><span className="mono" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><h3>{t}</h3><p>{d}</p></li>)}</ol>
          </section>

          <section className="sv-block sv-faq" aria-labelledby="sv-q">
            <h2 id="sv-q">Questions</h2>
            <div className="faq-list">
              {s.faq.map((f, i) => (
                <details key={f.q} className="faq-item" open={i === 0}>
                  <summary><span className="faq-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><span className="faq-q">{f.q}</span><span className="faq-ic" aria-hidden="true" /></summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
            {s.slug === 'reels-editing' && <a className="btn-text sv-game" href="/hook-game/">Play Spot the hook<span aria-hidden="true">→</span></a>}
          </section>

          <nav className="sv-block" aria-labelledby="sv-other">
            <h2 id="sv-other">Other services</h2>
            <ul className="sv-other">{servicePages.filter(o => o.slug !== s.slug).map(o => <li key={o.slug}><a href={`/services/${o.slug}/`}><b>{o.name}</b><span>{o.price}</span></a></li>)}</ul>
          </nav>
        </article>
        <Contact />
      </main>
    </>
  );
}
