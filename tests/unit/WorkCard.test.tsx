import { render, screen, within } from '@testing-library/react';
import { Work } from '../../components/Work';
import { WorkCard } from '../../components/WorkCard';
import { images } from '../../content/images';
import { projects } from '../../content/projects';
import { site } from '../../content/site';

const rowLabels = Object.values(site.work.rows);

describe.each(projects)('WorkCard: $title', (project) => {
  it('is an article with the title, meta line and the three rows in order', () => {
    render(<WorkCard project={project} />);
    const card = screen.getByRole('article');
    expect(
      within(card).getByRole('heading', { level: 3, name: project.title }),
    ).toBeInTheDocument();
    const meta = within(card).getByText(project.number).parentElement!;
    expect(meta).toHaveTextContent(project.org);
    const separator = within(meta).getByText('/');
    expect(separator).toHaveAttribute('aria-hidden', 'true');

    const terms = within(card).getAllByRole('term');
    expect(terms.map((t) => t.textContent)).toEqual(rowLabels);
    const texts = [project.problem, project.built, project.outcome];
    terms.forEach((term, i) => {
      expect(term.nextElementSibling).toHaveTextContent(texts[i]!);
      expect(term.closest('dl')).not.toBeNull();
    });
  });

  it('renders each tag and each link with an up-right arrow', () => {
    render(<WorkCard project={project} />);
    const card = screen.getByRole('article');
    for (const tag of project.tags)
      expect(within(card).getByText(tag)).toBeInTheDocument();
    for (const link of project.links) {
      const anchor = within(card).getByRole('link', { name: link.label });
      expect(anchor).toHaveAttribute('href', link.href);
      expect(anchor.querySelector('svg')).not.toBeNull();
    }
  });

  it('shows a figure only on the featured card', () => {
    render(<WorkCard project={project} />);
    const card = screen.getByRole('article');
    if (project.layout !== 'featured') {
      expect(within(card).queryByRole('figure')).toBeNull();
      return;
    }
    const figure = within(card).getByRole('figure');
    expect(
      within(figure).getByRole('img', { name: images.citeCheck.alt }),
    ).toBeInTheDocument();
    expect(figure.querySelector('picture img')).not.toBeNull();
    expect(within(figure).queryByRole('link')).toBeNull();
    expect(figure.querySelector('figcaption')).toBeNull();
    expect(
      within(card).getByRole('link', { name: 'Business Insider feature' }),
    ).toBeInTheDocument();
    if (project.badge)
      expect(within(card).getByText(project.badge)).toBeInTheDocument();
  });

  it.skipIf(!projects.some((p) => p.context))(
    'renders the context after the rows with its source link',
    () => {
      render(<WorkCard project={project} />);
      if (!project.context) return;
      const card = screen.getByRole('article');
      const text = within(card).getByText(project.context.text, {
        exact: false,
      });
      const dl = card.querySelector('dl')!;
      expect(
        dl.compareDocumentPosition(text) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      expect(
        within(card).getByRole('link', { name: project.context.sourceLabel }),
      ).toHaveAttribute('href', project.context.sourceHref);
    },
  );
});

describe.each(projects)('WorkCard case-study link: $title', (project) => {
  it('is first in the links row on the featured card only', () => {
    render(<WorkCard project={project} />);
    const card = screen.getByRole('article');
    const anchor = card.querySelector('a[href^="/work/"]');
    if (!project.caseStudy) {
      expect(anchor).toBeNull();
      return;
    }
    // next/link adds the trailing slash from next.config at build time; the
    // unit environment has no such config, so accept either spelling here.
    expect(anchor!.getAttribute('href')).toMatch(
      new RegExp(`^/work/${project.caseStudy}/?$`),
    );
    expect(anchor).toHaveTextContent(site.work.caseStudyLabel);
    expect(anchor).toHaveTextContent(site.work.caseStudyShortLabel);
    expect(anchor!.querySelector('svg')).not.toBeNull();
    const links = card.querySelectorAll('a');
    const biLink = within(card).getByRole('link', {
      name: 'Business Insider feature',
    });
    expect([...links].indexOf(anchor as HTMLAnchorElement)).toBeLessThan(
      [...links].indexOf(biLink as HTMLAnchorElement),
    );
    expect(anchor!.parentElement).toBe(biLink.parentElement);
  });
});

test('Work is the #work section labelled by its h2, with the cards in order', () => {
  render(<Work />);
  const section = document.getElementById('work')!;
  expect(section.tagName).toBe('SECTION');
  const heading = screen.getByRole('heading', {
    level: 2,
    name: site.work.heading,
  });
  expect(section).toHaveAttribute('aria-labelledby', heading.id);
  const titles = within(section)
    .getAllByRole('article')
    .map((a) => within(a).getByRole('heading', { level: 3 }).textContent);
  expect(titles).toEqual(projects.map((p) => p.title));
  expect(section).toHaveTextContent(site.work.kicker);
});
