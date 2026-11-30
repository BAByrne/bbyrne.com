import { site } from '../content/site';
import { pageMetadata } from '../lib/metadata';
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
});

export default function Home() {
  return (
    <>
      <Hero />
      <Work />
      <Impact />
      <About />
      <Skills />
    </>
  );
}
