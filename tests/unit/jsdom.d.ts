// jsdom ships no types and @types/jsdom is not a dependency. This covers the
// one use: running an inline script in an isolated window.
declare module 'jsdom' {
  export class JSDOM {
    constructor(
      html?: string,
      options?: { url?: string; runScripts?: 'outside-only' | 'dangerously' },
    );
    window: Window & typeof globalThis & { eval(source: string): unknown };
  }
}
