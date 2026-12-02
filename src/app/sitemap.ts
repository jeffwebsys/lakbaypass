import type { MetadataRoute } from 'next';
import { CORRIDOR_SEO_PAGES } from '@/lib/seo/corridorPages';
import { SITE_URL } from '@/lib/siteConfig';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/app`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.95,
    },
  ];

  const corridorEntries: MetadataRoute.Sitemap = CORRIDOR_SEO_PAGES.map((c) => ({
    url: `${SITE_URL}/routes/${c.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  return [...staticEntries, ...corridorEntries];
}
