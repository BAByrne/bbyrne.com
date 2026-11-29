import { render, screen } from '@testing-library/react';
import Home from '@/app/page';

test('home shows the name as the only h1', () => {
  render(<Home />);
  const headings = screen.getAllByRole('heading', { level: 1 });
  expect(headings).toHaveLength(1);
  expect(headings[0]).toHaveTextContent('Brian Byrne');
});

test('home says the new site is in progress', () => {
  render(<Home />);
  expect(
    screen.getByText(
      'Senior front-end & full-stack engineer. New site in progress.',
    ),
  ).toBeVisible();
});
