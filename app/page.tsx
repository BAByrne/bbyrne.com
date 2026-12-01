import { site } from '../content/site';
import { pageMetadata } from '../lib/metadata';
import { personJsonLd, serializeJsonLd } from '../lib/structured-data';
import { About } from '../components/About';
import { Hero } from '../components/Hero';
import { Impact } from '../components/Impact';
import { Skills } from '../components/Skills';
import { Work } from '../components/Work';

export const metadata = pageMetadata({
  title: site.metadata.title,
  description: site.metadata.description,
  path: '/',
  type: 'website',
  image: { path: '/og/home.png', alt: site.og.homeAlt },
});

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(personJsonLd()) }}
      />
      <Hero />
      <Work />
      <Impact />
      <About />
      <Skills />
    </>
  );
}
