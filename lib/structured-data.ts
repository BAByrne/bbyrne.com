import { images, imageUrl } from '../content/images';
import { site } from '../content/site';
import { absoluteUrl } from './metadata';

// JSON.stringify with every "<" escaped, so the payload can never close
// its script tag.
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function personJsonLd(): Record<string, unknown> {
  const { portrait } = images;
  const largest = Math.max(...portrait.widths);
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    jobTitle: site.hero.title,
    url: absoluteUrl('/'),
    image: absoluteUrl(imageUrl(portrait, largest, 'webp')),
    sameAs: [site.links.linkedin.href, site.links.github.href],
    knowsAbout: site.person.knowsAbout,
  };
}
