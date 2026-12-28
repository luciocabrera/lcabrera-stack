import { describe, expect, it } from 'vite-plus/test';

import { toEmailHtml } from './to-email-html.util.ts';

const ORIGIN = 'https://site.example';

describe('toEmailHtml', () => {
  it('keeps every line break, whichever way it is written', () => {
    expect(toEmailHtml({ text: 'a\nb\r\nc\rd\n\ne' })).toContain(
      '<div>a<br>b<br>c<br>d<br><br>e</div>',
    );
  });

  it('escapes the text, the heading and the language', () => {
    const attack = `"><img src=x onerror='y'>&`;
    const html = toEmailHtml({
      heading: attack,
      language: attack,
      origin: ORIGIN,
      text: attack,
    });

    expect(html).not.toContain('<img');
    expect(
      html.split('&quot;&gt;&lt;img src=x onerror=&#39;y&#39;&gt;&amp;'),
    ).toHaveLength(4);
  });

  it('links an address of its own origin and leaves a lookalike as text', () => {
    const html = toEmailHtml({
      origin: ORIGIN,
      text: [
        'https://site.example/reset?t=1',
        'https://site.example.evil.test',
        'https://site.example@evil.test',
      ].join('\n'),
    });

    expect(html.match(/<a /g)).toHaveLength(1);
    expect(html).toContain('<a href="https://site.example/reset?t=1"');
    expect(html).toContain(
      '<br>https://site.example.evil.test<br>https://site.example@evil.test</div>',
    );
  });

  it('leaves out the heading and the language it was not given', () => {
    const html = toEmailHtml({ text: 'a' });

    expect(html).toMatch(/^<!doctype html><html><head>/);
    expect(html).not.toContain('<h1');
  });

  it('puts the theme in the styles', () => {
    const html = toEmailHtml({
      origin: ORIGIN,
      text: ORIGIN,
      theme: {
        backgroundColor: '#eeeeee',
        fontFamily: '"Open Sans", serif',
        linkColor: 'green',
        textColor: 'black',
      },
    });

    expect(html).toContain(
      'background-color:#eeeeee;color:black;font-family:&quot;Open Sans&quot;, serif;',
    );
    expect(html).toContain('style="color:green"');
  });

  it('throws for a style value that could end the declaration', () => {
    expect(() =>
      toEmailHtml({ text: 'a', theme: { linkColor: 'red"><script>' } }),
    ).toThrow(/^linkColor may hold only/);
  });
});
