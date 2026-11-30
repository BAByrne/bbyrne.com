import { render, screen, within } from '@testing-library/react';
import { CaseStudyIntro } from '../../components/CaseStudyIntro';
import { site } from '../../content/site';
import type { CaseStudyFrontmatter } from '../../lib/case-studies';

const frontmatter: CaseStudyFrontmatter = {
  title: 'Fixture Title',
  kicker: 'Fixture kicker',
  lede: 'A fixture lede sentence.',
  meta: [
    { label: 'Role', value: 'Fixture role' },
    { label: 'Stack', value: 'Fixture stack' },
    { label: 'Press', value: 'Fixture Press', href: 'https://example.com/a' },
  ],
  figure: { image: 'citeCheck', caption: 'Fixture caption' },
  summary: { problem: 'p', built: 'b', outcome: 'o' },
};

describe('CaseStudyIntro', () => {
  it('is the #top header with the back link to the home work section', () => {
    const { container } = render(<CaseStudyIntro frontmatter={frontmatter} />);
    const header = container.querySelector('header')!;
    expect(header).toHaveAttribute('id', 'top');
    const back = within(header).getByRole('link', {
      name: site.caseStudy.back.label,
    });
    expect(back).toHaveAttribute('href', '/#work');
  });

  it('renders the kicker, the h1, the lede and the meta items in order', () => {
    const { container } = render(<CaseStudyIntro frontmatter={frontmatter} />);
    expect(screen.getByText('Fixture kicker')).toBeInTheDocument();
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1).toHaveAttribute('id', 'case-study-title');
    expect(h1).toHaveTextContent('Fixture Title');
    expect(screen.getByText('A fixture lede sentence.')).toBeInTheDocument();
    const terms = [...container.querySelectorAll('dt')];
    expect(terms.map((t) => t.textContent)).toEqual(['Role', 'Stack', 'Press']);
    expect(terms[0]!.nextElementSibling).toHaveTextContent('Fixture role');
  });

  it('renders a value as a link only when the item has an href', () => {
    render(<CaseStudyIntro frontmatter={frontmatter} />);
    const link = screen.getByRole('link', { name: 'Fixture Press' });
    expect(link).toHaveAttribute('href', 'https://example.com/a');
    expect(
      screen.queryByRole('link', { name: 'Fixture role' }),
    ).not.toBeInTheDocument();
  });
});
