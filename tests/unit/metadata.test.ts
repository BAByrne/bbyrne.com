import { absoluteUrl, pageMetadata } from '../../lib/metadata';

describe('absoluteUrl', () => {
  it('joins the site origin and a root-relative path', () => {
    expect(absoluteUrl('/work/x/')).toBe('https://bbyrne.com/work/x/');
    expect(absoluteUrl('/')).toBe('https://bbyrne.com/');
  });
});

describe('pageMetadata', () => {
  const base = {
    title: 'T',
    description: 'D',
    path: '/work/x/',
    type: 'article',
  } as const;

  it('sets canonical, Open Graph and Twitter fields from one source', () => {
    const meta = pageMetadata({
      ...base,
      image: { path: '/og/x.png', alt: 'A' },
    });
    const image = {
      url: 'https://bbyrne.com/og/x.png',
      width: 1200,
      height: 630,
      alt: 'A',
    };
    expect(meta.title).toBe('T');
    expect(meta.description).toBe('D');
    expect(meta.alternates?.canonical).toBe('https://bbyrne.com/work/x/');
    expect(meta.openGraph).toMatchObject({
      title: 'T',
      description: 'D',
      url: 'https://bbyrne.com/work/x/',
      siteName: 'Brian Byrne',
      locale: 'en_US',
      type: 'article',
      images: [image],
    });
    expect(meta.twitter).toMatchObject({
      card: 'summary_large_image',
      title: 'T',
      description: 'D',
      images: [{ url: image.url, alt: 'A' }],
    });
  });

  it('leaves images out when none is given', () => {
    const meta = pageMetadata(base);
    expect(meta.openGraph).not.toHaveProperty('images');
    expect(meta.twitter).not.toHaveProperty('images');
    expect(meta.twitter).toMatchObject({ card: 'summary_large_image' });
  });
});
