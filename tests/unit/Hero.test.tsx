import { render, screen, within } from '@testing-library/react';
import { Hero } from '../../components/Hero';
import { site } from '../../content/site';

test('the #top section is labelled by the h1, title then muted tail', () => {
  render(<Hero />);
  const heading = screen.getByRole('heading', { level: 1 });
  const section = document.getElementById('top')!;
  expect(section.tagName).toBe('SECTION');
  expect(section).toHaveAttribute('aria-labelledby', heading.id);
  expect(heading).toHaveTextContent(
    `${site.hero.title} ${site.hero.titleMuted}`,
  );
});

test('the buttons are résumé, LinkedIn, GitHub and email, in order', () => {
  render(<Hero />);
  const links = within(document.getElementById('top')!).getAllByRole('link');
  expect(links).toHaveLength(4);
  const [resume, linkedin, github, email] = links as [
    HTMLElement,
    HTMLElement,
    HTMLElement,
    HTMLElement,
  ];
  expect(resume).toHaveAttribute('href', site.resume.href);
  expect(resume).toHaveAttribute('download');
  expect(resume).toHaveTextContent(site.hero.resumeLabel);
  expect(linkedin).toHaveAttribute('href', site.links.linkedin.href);
  expect(github).toHaveAttribute('href', site.links.github.href);
  expect(email).toHaveAttribute('href', site.email.href);
  expect(email.getAttribute('href')).toMatch(/^mailto:/);
  for (const link of [linkedin, github, email])
    expect(link).not.toHaveAttribute('target');
});

test('the strip is a dl with one dt per entry', () => {
  render(<Hero />);
  const terms = screen.getAllByRole('term');
  expect(terms.map((t) => t.textContent)).toEqual(
    site.hero.strip.map((s) => s.label),
  );
  const first = site.hero.strip[0]!;
  expect(terms[0]!.nextElementSibling).toHaveTextContent(
    `${first.name} · ${first.detail}`,
  );
  expect(terms[0]!.closest('dl')).not.toBeNull();
});

// jsdom applies no CSS, so both copies of the detail are present.
test('the status and detail both render', () => {
  render(<Hero />);
  expect(screen.getByText(site.hero.status)).toBeInTheDocument();
  expect(screen.getAllByText(new RegExp(site.hero.detail)).length).toBe(2);
});

test('each action reports its event from the hero', () => {
  render(<Hero />);
  const links = within(document.getElementById('top')!).getAllByRole('link');
  const attrs = links.map((link) =>
    Object.fromEntries(
      link
        .getAttributeNames()
        .filter((name) => name.startsWith('data-analytics'))
        .map((name) => [name, link.getAttribute(name)]),
    ),
  );
  expect(attrs).toEqual([
    {
      'data-analytics': 'resume_download',
      'data-analytics-placement': 'hero',
    },
    {
      'data-analytics': 'profile_click',
      'data-analytics-profile': 'linkedin',
      'data-analytics-placement': 'hero',
    },
    {
      'data-analytics': 'profile_click',
      'data-analytics-profile': 'github',
      'data-analytics-placement': 'hero',
    },
    {
      'data-analytics': 'contact_email',
      'data-analytics-method': 'link',
      'data-analytics-placement': 'hero',
    },
  ]);
});
