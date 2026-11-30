import { act, fireEvent, render, screen } from '@testing-library/react';
import { EmailButton } from '../../components/EmailButton';
import { site } from '../../content/site';

const { address, href, copyLabel, copied, copiedAnnouncement } = site.email;
const { failedAnnouncement } = site.email;

const setup = () =>
  render(
    <EmailButton
      address={address}
      href={href}
      copyLabel={copyLabel}
      copied={copied}
      copiedAnnouncement={copiedAnnouncement}
      failedAnnouncement={failedAnnouncement}
    />,
  );

const copyButton = () => screen.getByRole('button', { name: copyLabel });
const region = () => screen.getByRole('status');

// Clicks, then lets the clipboard promise settle without running timers.
async function click() {
  await act(async () => {
    fireEvent.click(copyButton());
  });
}
const advance = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });

function stubClipboard(writeText: unknown) {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: writeText === undefined ? undefined : { writeText },
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  stubClipboard(vi.fn().mockResolvedValue(undefined));
});

afterEach(() => {
  vi.useRealTimers();
});

test('the address is a mailto link and the copy control is a button', () => {
  setup();
  expect(screen.getByRole('link', { name: address })).toHaveAttribute(
    'href',
    href,
  );
  expect(copyButton()).toHaveAttribute('type', 'button');
  expect(region()).toHaveAttribute('aria-live', 'polite');
});

test('a copy writes the address, shows Copied and announces it', async () => {
  setup();
  await click();
  expect(navigator.clipboard.writeText).toHaveBeenCalledWith(address);
  expect(screen.getByText(copied)).toBeVisible();
  await advance(16);
  expect(region()).toHaveTextContent(copiedAnnouncement);
  await advance(2000);
  expect(screen.queryByText(copied)).not.toBeInTheDocument();
  expect(region()).toBeEmptyDOMElement();
});

test('a second click restarts the 2 second timer', async () => {
  setup();
  await click();
  await advance(1500);
  await click();
  await advance(1500);
  expect(screen.getByText(copied)).toBeVisible();
  await advance(500);
  expect(screen.queryByText(copied)).not.toBeInTheDocument();
});

test('a rejected write announces the failure and never shows Copied', async () => {
  stubClipboard(vi.fn().mockRejectedValue(new Error('denied')));
  setup();
  await click();
  await advance(16);
  expect(screen.queryByText(copied)).not.toBeInTheDocument();
  expect(region()).toHaveTextContent(failedAnnouncement);
});

test('a missing clipboard announces the failure without throwing', async () => {
  stubClipboard(undefined);
  setup();
  await click();
  await advance(16);
  expect(screen.queryByText(copied)).not.toBeInTheDocument();
  expect(region()).toHaveTextContent(failedAnnouncement);
});

test('the region is emptied between two copies so the second is announced', async () => {
  setup();
  await click();
  await advance(16);
  expect(region()).toHaveTextContent(copiedAnnouncement);
  await click();
  expect(region()).toBeEmptyDOMElement();
  await advance(16);
  expect(region()).toHaveTextContent(copiedAnnouncement);
});

test('unmounting during the 2 seconds leaves no pending timer', async () => {
  const { unmount } = setup();
  await click();
  expect(vi.getTimerCount()).toBeGreaterThan(0);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
