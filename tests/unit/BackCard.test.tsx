import { render, screen, within } from '@testing-library/react';
import { BackCard } from '../../components/BackCard';
import { site } from '../../content/site';

describe('BackCard', () => {
  it('is a named nav with one link to the home work section', () => {
    render(<BackCard />);
    const nav = screen.getByRole('navigation', {
      name: site.caseStudy.more.label,
    });
    const links = within(nav).getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute('href', '/#work');
    expect(links[0]).toHaveTextContent(site.caseStudy.more.kicker);
    expect(links[0]).toHaveTextContent(site.caseStudy.back.label);
  });
});
