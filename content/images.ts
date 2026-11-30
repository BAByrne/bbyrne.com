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
  citeCheck: {
    id: 'citeCheck',
    file: 'cite-check-report-screenshot.webp',
    width: 1600,
    height: 972,
    widths: [800, 1600],
    sizes: '(max-width: 1040px) 100vw, 480px',
    alt: 'Clearbrief Cite Check Report: an overview of the checked document, citation counts, and lists of corrected and ignored red flags.',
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
