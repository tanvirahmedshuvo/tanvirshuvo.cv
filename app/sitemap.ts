import type { MetadataRoute } from 'next';
import { reels, works } from './data';
import { servicePages } from './service-pages';
import { caseStudies } from './case-studies';

export const dynamic = 'force-static';

// Next.js writes video text into the XML as-is, so escape it here (one "&" made the whole sitemap invalid).
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Change this when the text or videos on the pages change. A new date on every build makes Google ignore the dates.
const lastModified = '2026-12-24';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: 'https://tanvirahmedshuvo.com/', lastModified, changeFrequency: 'monthly', priority: 1, images: ['https://tanvirahmedshuvo.com/me-blazer-v2.webp', 'https://tanvirahmedshuvo.com/og.jpg'] },
    { url: 'https://tanvirahmedshuvo.com/videos/', lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: 'https://tanvirahmedshuvo.com/pricing/', lastModified, changeFrequency: 'monthly', priority: 0.8 },
    ...servicePages.map(s => ({ url: `https://tanvirahmedshuvo.com/services/${s.slug}/`, lastModified, changeFrequency: 'monthly' as const, priority: 0.9 })),
    { url: 'https://tanvirahmedshuvo.com/case-studies/', lastModified, changeFrequency: 'monthly', priority: 0.8 },
    ...caseStudies.map(c => ({ url: `https://tanvirahmedshuvo.com/case-studies/${c.slug}/`, lastModified, changeFrequency: 'yearly' as const, priority: 0.8, images: c.scenes.map(s => 'https://tanvirahmedshuvo.com' + s.img) })),
    { url: 'https://tanvirahmedshuvo.com/reviews/', lastModified, changeFrequency: 'weekly', priority: 0.6 },
    { url: 'https://tanvirahmedshuvo.com/hook-game/', lastModified, changeFrequency: 'monthly', priority: 0.7, images: ['https://tanvirahmedshuvo.com/og-hook.jpg'] },
    ...[...works, ...reels].map(v => {
      const [m, s] = v.length.split(':').map(Number);
      return {
        url: `https://tanvirahmedshuvo.com/videos/${v.slug}/`,
        lastModified,
        changeFrequency: 'yearly' as const,
        priority: 0.7,
        images: ['https://tanvirahmedshuvo.com' + v.poster],
        videos: [{
          title: esc(`${v.title}: ${v.client}`),
          description: esc(v.blurb),
          thumbnail_loc: 'https://tanvirahmedshuvo.com' + v.poster,
          content_loc: 'https://tanvirahmedshuvo.com' + v.src,
          duration: m * 60 + s,
          publication_date: `${v.date ?? '2026-12-16'}T12:00:00+06:00`,
          family_friendly: 'yes' as const,
          uploader: { info: 'https://tanvirahmedshuvo.com/', content: 'Md Tanvir Ahmed Shuvo' },
        }],
      };
    }),
  ];
}
