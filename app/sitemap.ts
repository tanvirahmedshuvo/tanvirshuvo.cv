import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: 'https://tanvirshuvo.cv/', changeFrequency: 'monthly', priority: 1 },
    { url: 'https://tanvirshuvo.cv/videos/', changeFrequency: 'monthly', priority: 0.8 },
  ];
}
