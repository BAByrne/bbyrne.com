import { render, screen } from '@testing-library/react';
import { Footer } from '../../components/Footer';
import { site } from '../../content/site';

test('the contentinfo landmark is the #contact anchor target', () => {
  render(<Footer />);
  expect(screen.getByRole('contentinfo')).toHaveAttribute('id', 'contact');
});

test('an h2 is followed by the lede', () => {
  render(<Footer />);
  const heading = screen.getByRole('heading', {
    level: 2,
    name: site.footer.heading,
  });
  expect(heading.nextElementSibling).toHaveTextContent(site.footer.lede);
});

// jsdom applies no CSS modules, so each button shows both of its labels.
// The per-breakpoint accessible names are asserted in e2e.
test('the Résumé link downloads the PDF', () => {
  render(<Footer />);
  const link = screen.getByRole('link', { name: /Résumé \(PDF\)/ });
  expect(link).toHaveAttribute('href', site.resume.href);
  expect(link).toHaveAttribute('download');
});

test('the LinkedIn and GitHub links go to the profiles', () => {
  render(<Footer />);
  expect(screen.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute(
    'href',
    site.links.linkedin.href,
  );
  expect(
    screen.getByRole('link', { name: /GitHub · BAByrne/ }),
  ).toHaveAttribute('href', site.links.github.href);
});

test('the copyright shows and the credit links to the repository', () => {
  render(<Footer />);
  expect(screen.getByText(site.footer.copyright)).toBeInTheDocument();
  expect(
    screen.getByRole('link', { name: site.footer.credit }),
  ).toHaveAttribute('href', site.links.repo);
});

test('the email link and copy button come before the Résumé link', () => {
  render(<Footer />);
  const email = screen.getByRole('link', { name: site.email.address });
  expect(email).toHaveAttribute('href', site.email.href);
  const copy = screen.getByRole('button', { name: site.email.copyLabel });
  const resume = screen.getByRole('link', { name: /Résumé \(PDF\)/ });
  const before = Node.DOCUMENT_POSITION_FOLLOWING;
  expect(email.compareDocumentPosition(copy) & before).toBeTruthy();
  expect(copy.compareDocumentPosition(resume) & before).toBeTruthy();
});

const analyticsOf = (element: HTMLElement) =>
  Object.fromEntries(
    element
      .getAttributeNames()
      .filter((name) => name.startsWith('data-analytics'))
      .map((name) => [name, element.getAttribute(name)]),
  );

test('the footer actions report their events from the footer', () => {
  render(<Footer />);
  expect(
    analyticsOf(screen.getByRole('link', { name: /Résumé \(PDF\)/ })),
  ).toEqual({
    'data-analytics': 'resume_download',
    'data-analytics-placement': 'footer',
  });
  expect(analyticsOf(screen.getByRole('link', { name: /LinkedIn/ }))).toEqual({
    'data-analytics': 'profile_click',
    'data-analytics-profile': 'linkedin',
    'data-analytics-placement': 'footer',
  });
  expect(
    analyticsOf(screen.getByRole('link', { name: /GitHub · BAByrne/ })),
  ).toEqual({
    'data-analytics': 'profile_click',
    'data-analytics-profile': 'github',
    'data-analytics-placement': 'footer',
  });
  expect(
    analyticsOf(screen.getByRole('link', { name: site.email.address })),
  ).toEqual({
    'data-analytics': 'contact_email',
    'data-analytics-method': 'link',
    'data-analytics-placement': 'footer',
  });
  expect(
    analyticsOf(screen.getByRole('button', { name: site.email.copyLabel })),
  ).toEqual({
    'data-analytics': 'contact_email',
    'data-analytics-method': 'copy',
    'data-analytics-placement': 'footer',
  });
});

test('the repository credit carries no analytics attribute', () => {
  render(<Footer />);
  const credit = screen.getByRole('link', { name: site.footer.credit });
  expect(analyticsOf(credit)).toEqual({});
});
