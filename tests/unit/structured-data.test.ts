import { site } from '../../content/site';
import { personJsonLd, serializeJsonLd } from '../../lib/structured-data';
import { absoluteUrl } from '../../lib/metadata';

test('serializeJsonLd escapes every "<" and round-trips', () => {
  const data = { a: '</script><b>' };
  const out = serializeJsonLd(data);
  expect(out).not.toContain('<');
  expect(JSON.parse(out)).toEqual(data);
});

test('personJsonLd describes the person from site content', () => {
  const person = personJsonLd();
  expect(person).toMatchObject({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    jobTitle: site.hero.title,
    url: absoluteUrl('/'),
    sameAs: [site.links.linkedin.href, site.links.github.href],
    knowsAbout: site.person.knowsAbout,
  });
  expect(person.image).toBe(absoluteUrl('/images/portrait-760.webp'));
});

test('personJsonLd leaves out email, address, location and employer', () => {
  const person = personJsonLd();
  for (const key of ['email', 'address', 'homeLocation', 'worksFor']) {
    expect(person).not.toHaveProperty(key);
  }
});
