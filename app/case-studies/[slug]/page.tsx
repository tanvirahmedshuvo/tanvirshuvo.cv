import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Cursor from '../../components/Cursor';
import Nav from '../../components/Nav';
import Contact from '../../components/Contact';
import Label from '../../components/Label';
import { works } from '../../data';
import { caseStudies, workflow } from '../../case-studies';
import { servicePages } from '../../service-pages';

const base = 'https://tanvirahmedshuvo.com';

export const dynamicParams = false;
export const generateStaticParams = () => caseStudies.map(c => ({ slug: c.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = caseStudies.find(x => x.slug === slug);
  if (!c) return {};
  const url = `/case-studies/${c.slug}/`;
  return {
    title: { absolute: c.title },
    description: c.description,
    alternates: { canonical: url },
    openGraph: { title: c.title, description: c.description, url: base + url, siteName: 'Md Tanvir Ahmed Shuvo', type: 'article',
      images: [{ url: c.og, width: 1200, height: 630, alt: `A scene from the ${c.name} video` }] },
    twitter: { card: 'summary_large_image', title: c.title, description: c.description, images: [c.og] },
  };
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = caseStudies.find(x => x.slug === slug);
  if (!c) notFound();
  const v = works.find(w => w.slug === c.video)!;
  const svc = servicePages.find(s => s.slug === c.service)!;
  const url = `${base}/case-studies/${c.slug}/`;
  const me = { '@type': 'Person', '@id': base + '/#person', name: 'Md Tanvir Ahmed Shuvo', url: base + '/' };
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Article', '@id': url + '#article', headline: c.title, description: c.description, url, mainEntityOfPage: url,
        image: [base + c.og, ...c.scenes.map(s => base + s.img)], datePublished: '2026-12-24T12:00:00+06:00', author: me, publisher: me,
        about: { '@id': `${base}/videos/${v.slug}/#video` } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: base + '/' },
        { '@type': 'ListItem', position: 2, name: 'Case studies', item: base + '/case-studies/' },
        { '@type': 'ListItem', position: 3, name: c.name, item: url },
      ] },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Cursor />
      <Nav home={false} page="/case-studies/" />
      <main id="main">
        <article className="sv sec cs">
          <nav className="vw-crumbs mono" aria-label="Breadcrumb">
            <a href="/">Home</a><span aria-hidden="true">/</span><a href="/case-studies/">Case studies</a><span aria-hidden="true">/</span><span aria-current="page">{c.name}</span>
          </nav>
          <header>
            <Label>Case study</Label>
            <h1>{c.h1}</h1>
            <p className="sv-lead">{c.lead}</p>
          </header>
          <div className="vw-media cs-video">
            <video src={v.src} poster={v.poster} controls playsInline preload="metadata" width={1280} height={720} aria-label={`${v.title} video`} />
          </div>
          <dl className="cs-facts">{c.facts.map(([k, t, href]) => <div key={k}><dt className="mono">{k}</dt><dd>{href ? <a href={href} target="_blank" rel="noopener">{t}<span aria-hidden="true"> ↗</span></a> : t}</dd></div>)}</dl>

          <section className="sv-block" aria-labelledby="cs-steps">
            <h2 id="cs-steps">My workflow</h2>
            <ol className="cs-steps">
              {c.steps.map((d, i) => <li key={i}><span className="mono" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><h3>{workflow[i]}</h3><p>{d}</p></li>)}
            </ol>
          </section>

          <section className="sv-block" aria-labelledby="cs-scenes">
            <h2 id="cs-scenes">Scene by scene</h2>
            <ol className="cs-scenes">
              {c.scenes.map(s => (
                <li key={s.t}>
                  <img src={s.img} alt={s.alt} width={s.w} height={s.h} loading="lazy" decoding="async" />
                  <div><span className="mono">{s.at}</span><h3>{s.t}</h3><p>{s.d}</p></div>
                </li>
              ))}
            </ol>
          </section>

          {c.vertical && <section className="sv-block cs-vert" aria-labelledby="cs-vert">
            <img src={c.vertical.img} alt={c.vertical.alt} width={720} height={1280} loading="lazy" decoding="async" />
            <div>
              <h2 id="cs-vert">{c.vertical.t}</h2>
              <p>{c.vertical.d}</p>
              <a className="btn-text" href={c.vertical.href}>Watch the vertical version<span aria-hidden="true">→</span></a>
            </div>
          </section>}

          <section className="sv-block cs-end" aria-labelledby="cs-end">
            <h2 id="cs-end">Need a video like this?</h2>
            <p>{svc.name}: {svc.price} on your first project with me.</p>
            <div className="vw-btns">
              <a className="btn-pill" href="#contact">Start a similar project<span className="arr" aria-hidden="true">↗</span></a>
              <a className="btn-pill white" href={`/services/${svc.slug}/`}>See details and price<span className="arr" aria-hidden="true">↗</span></a>
            </div>
          </section>
        </article>
        <Contact />
      </main>
    </>
  );
}
