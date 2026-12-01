import type { Metadata } from 'next';
import { site } from '../content/site';

export type OgImage = { path: string; alt: string };

type Page = {
  title: string;
  description: string;
  path: string;
  type: 'website' | 'article';
  image?: OgImage;
};

export function absoluteUrl(path: string): string {
  return `${site.url}${path}`;
}

// Next merges metadata shallowly, so every page builds its whole
// alternates, openGraph and twitter objects here.
export function pageMetadata({
  title,
  description,
  path,
  type,
  image,
}: Page): Metadata {
  const url = absoluteUrl(path);
  const ogImage = image && {
    url: absoluteUrl(image.path),
    width: 1200,
    height: 630,
    alt: image.alt,
  };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: site.name,
      locale: 'en_US',
      type,
      ...(ogImage && { images: [ogImage] }),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(ogImage && { images: [{ url: ogImage.url, alt: ogImage.alt }] }),
    },
  };
}
