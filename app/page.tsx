import { About } from '../components/About';
import { Hero } from '../components/Hero';
import { Impact } from '../components/Impact';
import { Skills } from '../components/Skills';
import { Work } from '../components/Work';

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
