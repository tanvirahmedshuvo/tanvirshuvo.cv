import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Cursor from '../../components/Cursor';
import Nav from '../../components/Nav';
import Label from '../../components/Label';
import Contact from '../../components/Contact';
import { categories, links, reels, works } from '../../data';
import { keepWords } from '../../text';
import { serviceOfVideo } from '../../service-pages';
import { caseOfVideo } from '../../case-studies';

const base = 'https://tanvirahmedshuvo.com';
const all = [...works.map(item => ({ item, vertical: false })), ...reels.map(item => ({ item, vertical: true }))];
const find = (slug: string) => all.find(v => v.item.slug === slug);
/** "1:07" -> "PT1M7S" */
const iso = (t: string) => { const [m, s] = t.split(':').map(Number); return `PT${m}M${s}S`; };
/** Pixel size of the source video. */
const dims = (vertical: boolean, square?: boolean) => (square ? [1080, 1080] : vertical ? [1080, 1920] : [1920, 1080]);

export const dynamicParams = false;
export function generateStaticParams() {
  return all.map(v => ({ slug: v.item.slug }));
}

function fit(text: string, max = 156) {
  let out = '';
  for (const sentence of text.match(/[^.!?]+[.!?]+/g) ?? [text]) {
    if ((out + sentence).trim().length > max) break;
    out += sentence;
  }
  out = out.trim();
  if (out) return out;
  const cut = text.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:\s]+$/, '') + '…';
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const v = find((await params).slug);
  if (!v) return {};
  const { item, vertical } = v;
  const url = `/videos/${item.slug}/`;
  // Google shows about 60 characters of a title, so use the longest version that fits.
  const name = `${item.title}: ${item.client}`;
  const title = { absolute: [`${name} | ${item.tags[0]} by Tanvir Shuvo`, `${name} | Tanvir Shuvo`, `${item.title} | ${item.tags[0]} by Tanvir Shuvo`, `${item.title} | Tanvir Shuvo`].find(t => t.length <= 62) ?? `${item.title} | Tanvir Shuvo` };
  // Google shows about 155 characters of a description: keep whole sentences that fit.
  const lead = item.blurb.length <= 158 ? item.blurb : fit(item.blurb);
  const description = [`${lead} Made by motion designer and video editor Md Tanvir Ahmed Shuvo.`, `${lead} By Tanvir Shuvo.`].find(d => !lead.endsWith('…') && d.length <= 158) ?? lead;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${item.title}: ${item.client}`,
      description: item.blurb,
      url: base + url,
      siteName: 'Md Tanvir Ahmed Shuvo',
      type: 'video.other',
      images: [{ url: item.poster, width: item.square ? 540 : vertical ? 540 : 1280, height: item.square ? 540 : vertical ? 960 : 720, alt: `${item.title}, ${item.client}` }],
      videos: [{ url: base + item.src, type: 'video/mp4', width: dims(vertical, item.square)[0], height: dims(vertical, item.square)[1] }],
    },
    twitter: { card: 'summary_large_image', title: `${item.title}: ${item.client}`, description: item.blurb, images: [item.poster] },
  };
}

export default async function Watch({ params }: { params: Promise<{ slug: string }> }) {
  const v = find((await params).slug);
  if (!v) notFound();
  const { item, vertical } = v;
  const cat = categories.find(c => c.id === item.cat)!;
  const url = `${base}/videos/${item.slug}/`;
  const cs = caseOfVideo(item.slug);
  const svc = serviceOfVideo(item.cat, vertical);
  const related = [...all.filter(o => o.item.cat === item.cat), ...all.filter(o => o.item.cat !== item.cat)]
    .filter(o => o.item.slug !== item.slug).slice(0, 3);

  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoObject',
        '@id': url + '#video',
        name: `${item.title}: ${item.client}`,
        description: item.blurb,
        thumbnailUrl: base + item.poster,
        contentUrl: base + item.src,
        uploadDate: `${item.date ?? '2026-12-16'}T12:00:00+06:00`,
        duration: iso(item.length),
        inLanguage: item.lang ? 'bn' : 'en',
        genre: cat.name,
        keywords: item.tags.join(', '),
        creator: { '@type': 'Person', '@id': base + '/#person', name: 'Md Tanvir Ahmed Shuvo', url: base + '/' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: base + '/' },
          { '@type': 'ListItem', position: 2, name: 'Videos', item: base + '/videos/' },
          { '@type': 'ListItem', position: 3, name: item.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Cursor />
      <Nav home={false} />
      <main id="main">
        <article className={`vw sec${vertical ? ' tall' : ''}${item.square ? ' sq' : ''}`}>
          <nav className="vw-crumbs mono" aria-label="Breadcrumb">
            <a href="/">Home</a><span aria-hidden="true">/</span><a href="/videos/">Videos</a><span aria-hidden="true">/</span><span aria-current="page">{item.title}</span>
          </nav>
          <div className="vw-grid">
            <div className="vw-media">
              <video src={item.src} poster={item.poster} controls playsInline preload="metadata"
                width={dims(vertical, item.square)[0]} height={dims(vertical, item.square)[1]} aria-label={`${item.title} video`} />
            </div>
            <div className="vw-txt">
              <Label>{cat.name}</Label>
              <h1>{item.title}<span className="vw-client">{item.client}</span></h1>
              <p className="vw-blurb">{keepWords(item.blurb)}</p>
              <dl className="vw-facts">
                <div><dt className="mono">Length</dt><dd>{item.length}</dd></div>
                <div><dt className="mono">Format</dt><dd>{item.square ? '1:1 square' : vertical ? '9:16 reel' : '16:9 video'}</dd></div>
                <div><dt className="mono">Language</dt><dd>{item.lang ? 'Bangla' : 'English'}</dd></div>
              </dl>
              <div className="tags">{item.tags.map(t => <span key={t}>{t}</span>)}</div>
              <p className="vw-cat muted">{keepWords(cat.blurb)}</p>
              <p className="vw-svc">Need one like this? <a href={`/services/${svc.slug}/`}>{svc.name}: details and price</a></p>
              {cs && <p className="vw-svc">How it was made: <a href={`/case-studies/${cs.slug}/`}>{cs.name} case study</a></p>}
              <div className="vw-btns">
                <a className="btn-pill" href="/#contact">Start a similar project<span className="arr">→</span></a>
                <a className="btn-pill white" href={links.upwork} target="_blank" rel="noopener">Hire me on Upwork<span className="arr">↗</span></a>
              </div>
            </div>
          </div>

          <section className="vw-more" aria-labelledby="vw-more-h">
            <div className="vw-more-head">
              <h2 id="vw-more-h">More videos</h2>
              <a className="btn-text" href="/videos/">See all videos <span aria-hidden="true">→</span></a>
            </div>
            <ul className="vw-rel">
              {related.map(({ item: r, vertical: rv }) => (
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
          </section>
        </article>
        <Contact />
      </main>
    </>
  );
}
