import type { MetadataRoute } from 'next';
import { reels, works } from './data';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: 'https://tanvirshuvo.cv/', lastModified, changeFrequency: 'monthly', priority: 1, images: ['https://tanvirshuvo.cv/me-blazer.webp', 'https://tanvirshuvo.cv/og.jpg'] },
    { url: 'https://tanvirshuvo.cv/videos/', lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: 'https://tanvirshuvo.cv/reviews/', lastModified, changeFrequency: 'weekly', priority: 0.6 },
    ...[...works, ...reels].map(v => {
      const [m, s] = v.length.split(':').map(Number);
      return {
        url: `https://tanvirshuvo.cv/videos/${v.slug}/`,
        lastModified,
        changeFrequency: 'yearly' as const,
        priority: 0.7,
        images: ['https://tanvirshuvo.cv' + v.poster],
        videos: [{
          title: `${v.title}: ${v.client}`,
          description: v.blurb,
          thumbnail_loc: 'https://tanvirshuvo.cv' + v.poster,
          content_loc: 'https://tanvirshuvo.cv' + v.src,
          duration: m * 60 + s,
          publication_date: `${v.date ?? '2026-12-16'}T12:00:00+06:00`,
          family_friendly: 'yes' as const,
          uploader: { info: 'https://tanvirshuvo.cv/', content: 'Md Tanvir Ahmed Shuvo' },
        }],
      };
    }),
  ];
}
