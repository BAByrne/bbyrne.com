import type { MetadataRoute } from 'next';
import { caseStudySlugs } from '../lib/case-studies';
import { absoluteUrl } from '../lib/metadata';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl('/') },
    ...caseStudySlugs().map((slug) => ({
      url: absoluteUrl(`/work/${slug}/`),
    })),
  ];
}
