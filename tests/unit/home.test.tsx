import { render, screen } from '@testing-library/react';
import Home from '@/app/page';
import { site } from '../../content/site';

test('home has exactly one h1, and it is the hero title', () => {
  render(<Home />);
  const headings = screen.getAllByRole('heading', { level: 1 });
  expect(headings).toHaveLength(1);
  expect(headings[0]).toHaveTextContent(site.hero.title);
});
