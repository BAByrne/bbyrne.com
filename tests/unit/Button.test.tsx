import { fireEvent, render, screen } from '@testing-library/react';
import { Button, LinkButton } from '../../components/Button';
import { DownloadIcon } from '../../components/icons';

afterEach(() => {
  vi.unstubAllEnvs();
});

test('LinkButton prefixes a root-relative href with the base path', () => {
  vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/bbyrne.com');
  render(
    <LinkButton href="/brian-byrne-resume.pdf" download>
      Résumé
    </LinkButton>,
  );
  const link = screen.getByRole('link', { name: 'Résumé' });
  expect(link).toHaveAttribute('href', '/bbyrne.com/brian-byrne-resume.pdf');
  expect(link).toHaveAttribute('download');
});

test('LinkButton opens external links in the same tab', () => {
  render(<LinkButton href="https://github.com/BAByrne">GitHub</LinkButton>);
  const link = screen.getByRole('link', { name: 'GitHub' });
  expect(link).toHaveAttribute('href', 'https://github.com/BAByrne');
  expect(link).not.toHaveAttribute('target');
});

test('the icon renders before the label and stays out of the name', () => {
  render(
    <LinkButton href="/x.pdf" icon={<DownloadIcon />}>
      Résumé
    </LinkButton>,
  );
  const link = screen.getByRole('link', { name: 'Résumé' });
  expect(link.firstElementChild?.tagName.toLowerCase()).toBe('span');
  expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  expect(link.textContent).toBe('Résumé');
  expect(
    link.querySelector('svg')!.compareDocumentPosition(link.lastChild!) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
});

test('Button renders type="button" and passes onClick through', () => {
  const onClick = vi.fn();
  render(<Button onClick={onClick}>Go</Button>);
  const button = screen.getByRole('button', { name: 'Go' });
  expect(button).toHaveAttribute('type', 'button');
  fireEvent.click(button);
  expect(onClick).toHaveBeenCalledTimes(1);
});

test('variants and sizes produce different class names', () => {
  render(
    <>
      <Button variant="primary">a</Button>
      <Button variant="secondary">b</Button>
      <Button size="md">c</Button>
      <Button size="sm">d</Button>
    </>,
  );
  const cls = (name: string) => screen.getByRole('button', { name }).className;
  expect(cls('a')).not.toBe(cls('b'));
  expect(cls('c')).not.toBe(cls('d'));
});

test('a className is appended to the variant classes', () => {
  render(
    <>
      <LinkButton href="/x" variant="primary">
        link
      </LinkButton>
      <LinkButton href="/x" variant="primary" className="extra">
        link extra
      </LinkButton>
      <Button variant="primary">button</Button>
      <Button variant="primary" className="extra">
        button extra
      </Button>
    </>,
  );
  for (const [role, name] of [
    ['link', 'link'],
    ['button', 'button'],
  ] as const) {
    const base = screen.getByRole(role, { name }).className;
    expect(base).not.toBe('');
    expect(screen.getByRole(role, { name: `${name} extra` }).className).toBe(
      `${base} extra`,
    );
  }
});
