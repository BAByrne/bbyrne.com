export type SiteImage = {
  id: string;
  file: string;
  width: number;
  height: number;
  widths: readonly [number, number];
  sizes: string;
  alt: string;
};

export const images = {
  portrait: {
    id: 'portrait',
    file: 'headshot-portrait.webp',
    width: 1024,
    height: 1280,
    widths: [380, 760],
    sizes: '380px',
    alt: 'Brian Byrne',
  },
  headshot: {
    id: 'headshot',
    file: 'headshot.webp',
    width: 480,
    height: 480,
    widths: [88, 176],
    sizes: '88px',
    alt: 'Brian Byrne',
  },
  businessInsider: {
    id: 'businessInsider',
    file: 'business-insider-cite-check.webp',
    width: 600,
    height: 364,
    widths: [300, 600],
    sizes: '300px',
    alt: 'Business Insider article, with a screenshot of a Cite Check Report showing citation counts and red flags',
  },
} as const satisfies Record<string, SiteImage>;

/** Root-relative URL of a generated variant, before the base path. */
export function imageUrl(
  image: SiteImage,
  width: number,
  format: 'avif' | 'webp',
): string {
  return `/images/${image.id}-${width}.${format}`;
}
