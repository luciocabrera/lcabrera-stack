import { describe, expect, it } from 'vite-plus/test';

import { escapeHtml } from './escape-html.util.ts';

describe('escapeHtml', () => {
  it('escapes the five characters, wherever they are', () => {
    expect(escapeHtml(`<a title="x" id='y'>&amp;</a>`)).toBe(
      '&lt;a title=&quot;x&quot; id=&#39;y&#39;&gt;&amp;amp;&lt;/a&gt;',
    );
  });

  it('leaves other text alone', () => {
    expect(escapeHtml('Año 1 = 2; `ok` 🎉\n')).toBe('Año 1 = 2; `ok` 🎉\n');
  });
});
