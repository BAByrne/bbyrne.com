import { JSDOM } from 'jsdom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GTAG_SRC, analyticsScript } from '../../lib/analytics-script';

const HTML =
  '<!doctype html><body><a id="cv" data-analytics="resume_download" data-analytics-placement="hero"><span id="inner">CV</span></a><a id="plain">x</a></body>';
const SETTINGS = { measurementId: 'G-TEST000000', hosts: ['example.test'] };

type Win = JSDOM['window'] & { dataLayer?: unknown[] };

const TRIGGERS = ['pointerdown', 'keydown', 'touchstart', 'wheel', 'scroll'];

type Call = { target: string; type: string; options: unknown };

function setup(url: string, opts: { settings?: typeof SETTINGS } = {}) {
  vi.useFakeTimers();
  const dom = new JSDOM(HTML, { url, runScripts: 'outside-only' });
  const win = dom.window as Win;
  const idle = vi.fn();
  win.requestIdleCallback = idle;
  const added: Call[] = [];
  const removed: Call[] = [];
  const wrap = (target: EventTarget, name: string) => {
    const add = target.addEventListener.bind(target);
    const remove = target.removeEventListener.bind(target);
    target.addEventListener = (type: string, l: never, options?: never) => {
      added.push({ target: name, type, options });
      add(type, l, options);
    };
    target.removeEventListener = (type: string, l: never, options?: never) => {
      removed.push({ target: name, type, options });
      remove(type, l, options);
    };
  };
  wrap(win.document, 'document');
  wrap(win, 'window');
  win.eval(analyticsScript(opts.settings ?? SETTINGS));
  const doc = win.document;
  return {
    win,
    doc,
    idle,
    added,
    removed,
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
    for (const type of TRIGGERS) t.fire(type);
    t.fire('click');
    t.fire('load', t.win);
    vi.advanceTimersByTime(10 * 60 * 1000);
    expect(t.win.dataLayer).toBeUndefined();
    expect(t.tags()).toHaveLength(0);
    expect(t.added).toEqual([]);
  });

  it('starts the data layer without a config command or a tag', () => {
    const t = setup('https://example.test/');
    const layer = t.layer();
    expect(layer[0]![0]).toBe('js');
    expect(layer[0]![1]).toBeInstanceOf(t.win.Date);
    expect(layer.some((e) => e[0] === 'config')).toBe(false);
    expect(t.tags()).toHaveLength(0);
  });

  it('never loads the tag on its own', () => {
    const t = setup('https://example.test/');
    t.fire('load', t.win);
    vi.advanceTimersByTime(10 * 60 * 1000);
    expect(t.tags()).toHaveLength(0);
    expect(t.idle).not.toHaveBeenCalled();
  });

  it.each(TRIGGERS)('loads the tag on the first %s', (type) => {
    const t = setup('https://example.test/');
    t.fire(type);
    expect(t.tags()).toHaveLength(1);
    const tag = t.tags()[0] as HTMLScriptElement;
    expect(tag.async).toBe(true);
    expect(tag.getAttribute('src')).toBe(GTAG_SRC + 'G-TEST000000');
  });

  it('loads one tag however many triggers fire', () => {
    const t = setup('https://example.test/');
    for (let i = 0; i < 2; i++) for (const type of TRIGGERS) t.fire(type);
    expect(t.tags()).toHaveLength(1);
  });

  it('listens passively and stops listening once loaded', () => {
    const t = setup('https://example.test/');
    const opts = { capture: true, passive: true };
    for (const type of TRIGGERS) {
      expect(t.added).toContainEqual({
        target: 'document',
        type,
        options: opts,
      });
    }
    expect(t.added.some((c) => c.type === 'load')).toBe(false);
    t.fire('scroll');
    for (const type of TRIGGERS) {
      expect(t.removed).toContainEqual({
        target: 'document',
        type,
        options: opts,
      });
    }
  });

  it('still reports clicks after the tag loads', () => {
    const t = setup('https://example.test/');
    t.fire('scroll');
    t.fire('click', t.doc.getElementById('inner')!);
    expect(t.layer()).toContainEqual([
      'event',
      'resume_download',
      { placement: 'hero' },
    ]);
  });

  it('keeps a click queued before the tag arrives', () => {
    const t = setup('https://example.test/');
    t.fire('click', t.doc.getElementById('inner')!);
    t.fire('pointerdown');
    const layer = t.layer();
    expect(layer[0]![0]).toBe('js');
    expect(layer[1]).toEqual([
      'event',
      'resume_download',
      { placement: 'hero' },
    ]);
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
