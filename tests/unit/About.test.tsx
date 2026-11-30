import { render, screen, within } from '@testing-library/react';
import { About } from '../../components/About';
import { images } from '../../content/images';
import { site } from '../../content/site';

describe('About', () => {
  it('is a section labelled by its h2', () => {
    const { container } = render(<About />);
    const section = container.querySelector('section#about')!;
    const heading = screen.getByRole('heading', {
      level: 2,
      name: site.about.heading,
    });
    expect(section).toHaveAttribute('aria-labelledby', heading.id);
  });

  it('has a figure with the portrait, the headshot for small screens and both caption halves', () => {
    render(<About />);
    const figure = screen.getByRole('figure');
    const img = within(figure).getByRole('img', { name: images.portrait.alt });
    const sources = Array.from(figure.querySelectorAll('source'));
    expect(
      sources.some((s) => s.srcset.includes(`${images.headshot.id}-`)),
    ).toBe(true);
    expect(img.getAttribute('src')).toContain(images.portrait.id);
    const caption = figure.querySelector('figcaption')!;
    for (const half of site.about.caption) {
      expect(caption).toHaveTextContent(half);
    }
  });

  it('has both paragraphs', () => {
    render(<About />);
    for (const text of site.about.paragraphs) {
      expect(screen.getByText(text).tagName).toBe('P');
    }
  });

  it('lists the facts in a description list', () => {
    const { container } = render(<About />);
    const dl = container.querySelector('dl')!;
    expect(dl.querySelectorAll('dt')).toHaveLength(site.about.facts.length);
    site.about.facts.forEach((fact, i) => {
      expect(dl.querySelectorAll('dt')[i]).toHaveTextContent(fact.label);
      expect(dl.querySelectorAll('dd')[i]).toHaveTextContent(fact.value);
    });
  });
});
