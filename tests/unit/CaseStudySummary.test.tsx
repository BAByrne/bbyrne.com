import { render, screen, within } from '@testing-library/react';
import { CaseStudySummary } from '../../components/CaseStudySummary';
import { site } from '../../content/site';

const summary = {
  problem: 'Fixture problem text.',
  built: 'Fixture built text.',
  outcome: 'Fixture outcome text.',
};

describe('CaseStudySummary', () => {
  it('is a named region with three cards in order', () => {
    render(<CaseStudySummary summary={summary} />);
    const region = screen.getByRole('region', {
      name: site.caseStudy.summaryLabel,
    });
    const headings = within(region).getAllByRole('heading', { level: 2 });
    expect(headings.map((h) => h.textContent)).toEqual([
      site.caseStudy.summary.problem,
      site.caseStudy.summary.built,
      site.caseStudy.summary.outcome,
    ]);
    const texts = [summary.problem, summary.built, summary.outcome];
    headings.forEach((heading, i) => {
      expect(heading.nextElementSibling).toHaveTextContent(texts[i]!);
    });
  });
});
