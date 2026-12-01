import { JSDOM } from 'jsdom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GTAG_SRC, analyticsScript } from '../../lib/analytics-script';

const HTML =
  '<!doctype html><body><a id="cv" data-analytics="resume_download" data-analytics-placement="hero"><span id="inner">CV</span></a><a id="plain">x</a></body>';
const SETTINGS = { measurementId: 'G-TEST000000', hosts: ['example.test'] };

type Win = JSDOM['window'] & { dataLayer?: unknown[] };

function setup(
  url: string,
  opts: { idle?: boolean; settings?: typeof SETTINGS } = {},
) {
  const dom = new JSDOM(HTML, { url, runScripts: 'outside-only' });
  const win = dom.window as Win;
  let idleCb: IdleRequestCallback | undefined;
  if (opts.idle !== false) {
    win.requestIdleCallback = (cb) => {
      idleCb = cb;
      return 1;
    };
  }
  win.eval(analyticsScript(opts.settings ?? SETTINGS));
  const doc = win.document;
  return {
    win,
    doc,
    runIdle: () => idleCb?.({ didTimeout: false, timeRemaining: () => 0 }),
    layer: () =>
      (win.dataLayer ?? []).map((e) => Array.from(e as ArrayLike<unknown>)),
    tags: () =>
      doc.querySelectorAll('script[src^="https://www.googletagmanager.com/"]'),
    fire: (type: string, target: EventTarget = doc) =>
      target.dispatchEvent(new win.Event(type, { bubbles: true })),
  };
}

afterEach(() => {
  vi.useRealTimers();
});

describe('analyticsScript', () => {
  it('does nothing on an unlisted host', () => {
    const t = setup('https://elsewhere.test/');
    t.fire('pointerdown');
    t.fire('keydown');
    t.fire('load', t.win);
    t.runIdle();
    expect(t.win.dataLayer).toBeUndefined();
    expect(t.tags()).toHaveLength(0);
  });

  it('starts the data layer without a config command or a tag', () => {
    const t = setup('https://example.test/');
    const layer = t.layer();
    expect(layer[0]![0]).toBe('js');
    expect(layer[0]![1]).toBeInstanceOf(t.win.Date);
    expect(layer.some((e) => e[0] === 'config')).toBe(false);
    expect(t.tags()).toHaveLength(0);
  });

  it('loads the tag once after the first interaction', () => {
    const t = setup('https://example.test/');
    t.fire('pointerdown');
    expect(t.tags()).toHaveLength(1);
    const tag = t.tags()[0] as HTMLScriptElement;
    expect(tag.async).toBe(true);
    expect(tag.getAttribute('src')).toBe(GTAG_SRC + 'G-TEST000000');
    t.fire('keydown');
    t.fire('touchstart');
    t.runIdle();
    expect(t.tags()).toHaveLength(1);
  });

  it('loads the tag once when idle after load', () => {
    const t = setup('https://example.test/');
    t.fire('load', t.win);
    expect(t.tags()).toHaveLength(0);
    t.runIdle();
    expect(t.tags()).toHaveLength(1);
    t.runIdle();
    expect(t.tags()).toHaveLength(1);
  });

  it('falls back to a timeout without requestIdleCallback', () => {
    vi.useFakeTimers();
    const t = setup('https://example.test/', { idle: false });
    t.fire('load', t.win);
    vi.advanceTimersByTime(2500);
    expect(t.tags()).toHaveLength(1);
  });

  it('sends an event for a click inside a tracked element', () => {
    const t = setup('https://example.test/');
    t.fire('click', t.doc.getElementById('inner')!);
    expect(t.layer()).toContainEqual([
      'event',
      'resume_download',
      { placement: 'hero' },
    ]);
    expect(t.tags()).toHaveLength(0);
  });

  it('keeps the event when a pointerdown loads the tag first', () => {
    const t = setup('https://example.test/');
    t.fire('pointerdown');
    t.fire('click', t.doc.getElementById('inner')!);
    const layer = t.layer();
    expect(layer[0]![0]).toBe('js');
    expect(layer).toContainEqual([
      'event',
      'resume_download',
      { placement: 'hero' },
    ]);
    expect(t.tags()).toHaveLength(1);
  });

  it('turns hyphenated parameters into snake case', () => {
    const t = setup('https://example.test/');
    const cv = t.doc.getElementById('cv')!;
    cv.setAttribute('data-analytics-some-param', 'v');
    t.fire('click', cv);
    expect(t.layer()).toContainEqual([
      'event',
      'resume_download',
      { placement: 'hero', some_param: 'v' },
    ]);
  });

  it('ignores clicks outside tracked elements', () => {
    const t = setup('https://example.test/');
    t.fire('click', t.doc.getElementById('plain')!);
    expect(t.layer().filter((e) => e[0] === 'event')).toEqual([]);
  });

  it('is ES5', () => {
    const src = analyticsScript(SETTINGS);
    expect(() => new Function(src)).not.toThrow();
    expect(src).not.toMatch(/=>|`|\b(let|const|class)\b/);
  });

  it('serialises hostile settings safely', () => {
    const evil = {
      measurementId: 'G"</script><b id="x">',
      hosts: ['</script><i id="y">', 'example.test'],
    };
    const src = analyticsScript(evil);
    expect(src).not.toContain('</script>');
    expect(() => new Function(src)).not.toThrow();
    const t = setup('https://example.test/', { settings: evil });
    expect(t.doc.getElementById('x')).toBeNull();
    expect(t.doc.getElementById('y')).toBeNull();
    expect(t.doc.body.children).toHaveLength(2);
  });
});
