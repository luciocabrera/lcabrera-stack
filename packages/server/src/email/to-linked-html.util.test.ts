import { describe, expect, it } from 'vite-plus/test';

import { toLinkedHtml } from './to-linked-html.util.ts';

type ToHtmlArgs = {
  readonly line: string;
  readonly origin: string;
};

const toHtml = ({ line, origin }: ToHtmlArgs) =>
  toLinkedHtml({ line, linkStyle: 'color:blue', origin });

const ORIGIN = 'https://site.example';

describe('toLinkedHtml', () => {
  it('links its own addresses and escapes the rest', () => {
    expect(
      toHtml({
        line: '<b> https://site.example/a?b=1&c=2. https://evil.test/ "x"',
        origin: ORIGIN,
      }),
    ).toBe(
      '&lt;b&gt; <a href="https://site.example/a?b=1&amp;c=2" style="color:blue">https://site.example/a?b=1&amp;c=2</a>. https://evil.test/ &quot;x&quot;',
    );
  });

  it('links an http address when that is the origin', () => {
    expect(
      toHtml({
        line: 'http://localhost:3000/a',
        origin: 'http://localhost:3000',
      }),
    ).toBe(
      '<a href="http://localhost:3000/a" style="color:blue">http://localhost:3000/a</a>',
    );
  });

  it('leaves text that only a parser would take for an address', () => {
    const line = 'https://evil.test/ https:site.example/a';

    expect(toHtml({ line, origin: ORIGIN })).toBe(line);
  });

  it('keeps a quote in an address inside the attribute', () => {
    expect(
      toHtml({ line: `https://site.example/a'b"onclick="x`, origin: ORIGIN }),
    ).toBe(
      '<a href="https://site.example/a&#39;b" style="color:blue">https://site.example/a&#39;b</a>&quot;onclick=&quot;x',
    );
  });
});
