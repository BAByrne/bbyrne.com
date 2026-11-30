import { StrictMode } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { CaseStudyNav } from '../../components/CaseStudyNav';

const items = [
  { id: 'one', label: 'First' },
  { id: 'two', label: 'Second' },
  { id: 'three', label: 'Third' },
  { id: 'four', label: 'Fourth' },
  { id: 'five', label: 'Fifth' },
];
const HEADING = 'On this fixture';

let tops: Record<string, number>;

function setPage({ scrollY = 0, innerHeight = 800, scrollHeight = 5000 }) {
  Object.defineProperty(window, 'scrollY', {
    configurable: true,
    value: scrollY,
  });
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    value: innerHeight,
  });
  Object.defineProperty(document.documentElement, 'scrollHeight', {
    configurable: true,
    value: scrollHeight,
  });
}

function setup() {
  for (const { id } of items) {
    const heading = document.createElement('h2');
    heading.id = id;
    heading.getBoundingClientRect = () =>
      ({ top: tops[id] }) as unknown as DOMRect;
    document.body.append(heading);
  }
  return render(
    <CaseStudyNav items={items} heading={HEADING} backToTop="Back up" />,
  );
}

const link = (label: string) => screen.getByRole('link', { name: label });
const current = () =>
  screen
    .getAllByRole('link')
    .filter((a) => a.getAttribute('aria-current') === 'location')
    .map((a) => a.textContent);
const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
const scroll = () => {
  act(() => {
    window.dispatchEvent(new Event('scroll'));
  });
};
// Fires a scroll event, then runs the frame it schedules.
const scrollAndFrame = () => {
  scroll();
  advance(20);
};

beforeEach(() => {
  vi.useFakeTimers();
  tops = { one: 600, two: 1100, three: 1600, four: 2100, five: 2600 };
  setPage({});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.querySelectorAll('h2[id]').forEach((el) => el.remove());
});

test('renders the heading as the nav name, the links in order, and back to top', () => {
  setup();
  expect(screen.getByRole('navigation', { name: HEADING })).toBeTruthy();
  const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'));
  expect(hrefs).toEqual(['#one', '#two', '#three', '#four', '#five', '#top']);
  expect(link('Back up')).toBeTruthy();
});

test('no link is current before the first frame', () => {
  setup();
  expect(current()).toEqual([]);
});

test('the first link is current when the first heading is below the threshold', () => {
  setup();
  advance(20);
  expect(current()).toEqual(['First']);
});

test('a deep link marks its section on mount without a scroll event', () => {
  tops = { one: -2000, two: -1000, three: 32, four: 500, five: 1000 };
  setup();
  advance(20);
  expect(current()).toEqual(['Third']);
});

test('a scroll event moves the highlight on the next frame', () => {
  setup();
  advance(20);
  tops = { one: -400, two: 100, three: 600, four: 1100, five: 1600 };
  scroll();
  expect(current()).toEqual(['First']);
  advance(20);
  expect(current()).toEqual(['Second']);
});

test('a click holds the highlight while the page scrolls to the target', () => {
  setup();
  advance(20);
  fireEvent.click(link('Fifth'));
  expect(current()).toEqual(['Fifth']);

  // The page passes sections 2 to 4 on its way down.
  for (let elapsed = 50; elapsed <= 2000; elapsed += 50) {
    const y = (elapsed / 2000) * 2000;
    tops = {
      one: 600 - y,
      two: 1100 - y,
      three: 1600 - y,
      four: 2100 - y,
      five: 2600 - y,
    };
    advance(50);
    scroll();
    advance(0);
    expect(current()).toEqual(['Fifth']);
  }

  // The scrolling stops. 150ms later the lock is over.
  advance(150);
  tops = { one: -400, two: 140, three: 700, four: 1200, five: 1700 };
  scrollAndFrame();
  expect(current()).toEqual(['Second']);
});

test('back to top moves straight to the first link and holds through the scroll', () => {
  tops = { one: -4000, two: -3000, three: -2000, four: -900, five: 100 };
  setup();
  advance(20);
  expect(current()).toEqual(['Fifth']);

  fireEvent.click(link('Back up'));
  expect(current()).toEqual(['First']);

  // The page passes sections 4 to 2 on its way up.
  for (let elapsed = 50; elapsed <= 1000; elapsed += 50) {
    const y = 4000 - (elapsed / 1000) * 4000;
    tops = {
      one: 600 - y,
      two: 1100 - y,
      three: 1600 - y,
      four: 2100 - y,
      five: 2600 - y,
    };
    advance(50);
    scroll();
    advance(0);
    expect(current()).toEqual(['First']);
  }
});

test('the highlight updates when the lock ends after one late scroll', () => {
  setup();
  advance(20);
  fireEvent.click(link('Fifth'));
  advance(500);
  tops = { one: -400, two: 140, three: 700, four: 1200, five: 1700 };
  scroll();
  expect(current()).toEqual(['Fifth']);

  // No further scroll events. The lock ends 1200ms after the click.
  advance(800);
  expect(current()).toEqual(['Second']);
});

test('unmounting clears the lock timer', () => {
  const view = setup();
  advance(20);
  fireEvent.click(link('Fifth'));
  scroll();
  const frames = vi.spyOn(window, 'requestAnimationFrame');
  view.unmount();
  // A timer left running would schedule a frame when the lock ends.
  advance(2000);
  expect(frames).not.toHaveBeenCalled();
});

test('the last link is current at the bottom of the page', () => {
  setup();
  advance(20);
  setPage({ scrollY: 4200, innerHeight: 800, scrollHeight: 5000 });
  tops = { one: -4000, two: -3000, three: -2000, four: -900, five: 700 };
  scrollAndFrame();
  expect(current()).toEqual(['Fifth']);
});

test('unmounting removes the listeners and cancels a pending frame', () => {
  const remove = vi.spyOn(window, 'removeEventListener');
  const cancel = vi.spyOn(window, 'cancelAnimationFrame');
  const { unmount } = setup();
  advance(20);
  scroll();
  unmount();
  const removed = remove.mock.calls.map(([type]) => type);
  expect(removed).toContain('scroll');
  expect(removed).toContain('resize');
  expect(cancel).toHaveBeenCalled();
});

test('the highlight appears and tracks scrolling under Strict Mode', () => {
  for (const { id } of items) {
    const heading = document.createElement('h2');
    heading.id = id;
    heading.getBoundingClientRect = () =>
      ({ top: tops[id] }) as unknown as DOMRect;
    document.body.append(heading);
  }
  render(
    <StrictMode>
      <CaseStudyNav items={items} heading={HEADING} backToTop="Back up" />
    </StrictMode>,
  );
  advance(20);
  expect(current()).toEqual(['First']);
  tops = { one: -400, two: 100, three: 600, four: 1100, five: 1600 };
  scrollAndFrame();
  expect(current()).toEqual(['Second']);
});

test('a new items array keeps tracking scrolling', () => {
  const { rerender } = setup();
  scroll();
  rerender(
    <CaseStudyNav items={[...items]} heading={HEADING} backToTop="Back up" />,
  );
  advance(20);
  expect(current()).toEqual(['First']);
  tops = { one: -400, two: 100, three: 600, four: 1100, five: 1600 };
  scrollAndFrame();
  expect(current()).toEqual(['Second']);
});
