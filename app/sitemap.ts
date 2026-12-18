import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: 'https://tanvirshuvo.cv/', lastModified, changeFrequency: 'monthly', priority: 1, images: ['https://tanvirshuvo.cv/me-blazer.webp', 'https://tanvirshuvo.cv/og.jpg'] },
    { url: 'https://tanvirshuvo.cv/videos/', lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: 'https://tanvirshuvo.cv/reviews/', lastModified, changeFrequency: 'weekly', priority: 0.6 },
  ];
}
