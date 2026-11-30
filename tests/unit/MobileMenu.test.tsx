import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MobileMenu } from '../../components/MobileMenu';

const items = [
  { label: 'Work', href: '/#work' },
  { label: 'Contact', href: '/#contact' },
] as const;

function setup() {
  render(<MobileMenu items={items} label="Menu" navLabel="Primary" />);
  const button = screen.getByRole('button', { name: 'Menu' });
  const nav = screen.getByRole('navigation', { name: 'Primary' });
  return { button, nav };
}

test('starts closed, and the button controls the nav it renders', () => {
  const { button, nav } = setup();
  expect(button).toHaveAttribute('type', 'button');
  expect(button).toHaveAttribute('aria-expanded', 'false');
  expect(nav.id).not.toBe('');
  expect(button).toHaveAttribute('aria-controls', nav.id);
  expect(nav).not.toHaveAttribute('data-open');
  expect(
    button.compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  expect(
    within(nav)
      .getAllByRole('link')
      .map((a) => a.getAttribute('href')),
  ).toEqual(['/#work', '/#contact']);
});

test('a click opens the menu', async () => {
  const { button, nav } = setup();
  await act(async () => fireEvent.click(button));
  expect(button).toHaveAttribute('aria-expanded', 'true');
  expect(nav).toHaveAttribute('data-open');
});

test('Escape closes the open menu and focuses the button', async () => {
  const { button, nav } = setup();
  await act(async () => fireEvent.click(button));
  within(nav).getByRole('link', { name: 'Work' }).focus();

  await act(async () => fireEvent.keyDown(document, { key: 'Escape' }));
  expect(button).toHaveAttribute('aria-expanded', 'false');
  expect(nav).not.toHaveAttribute('data-open');
  expect(button).toHaveFocus();
});

test('Escape does nothing while the menu is closed', async () => {
  const { button } = setup();
  await act(async () => fireEvent.keyDown(document, { key: 'Escape' }));
  expect(button).toHaveAttribute('aria-expanded', 'false');
  expect(button).not.toHaveFocus();
});

test('a second click closes the menu', async () => {
  const { button, nav } = setup();
  await act(async () => fireEvent.click(button));
  await act(async () => fireEvent.click(button));
  expect(button).toHaveAttribute('aria-expanded', 'false');
  expect(nav).not.toHaveAttribute('data-open');
});

test('clicking a menu link closes the menu', async () => {
  const { button, nav } = setup();
  await act(async () => fireEvent.click(button));
  await act(async () =>
    fireEvent.click(within(nav).getByRole('link', { name: 'Contact' })),
  );
  expect(button).toHaveAttribute('aria-expanded', 'false');
  expect(nav).not.toHaveAttribute('data-open');
});
