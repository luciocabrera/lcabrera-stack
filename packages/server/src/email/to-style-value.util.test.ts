import { describe, expect, it } from 'vite-plus/test';

import { toStyleValue } from './to-style-value.util.ts';

describe('toStyleValue', () => {
  it.each([
    { expected: '#1a2b3c', value: '#1a2b3c' },
    { expected: 'rgb(1 2 3)', value: 'rgb(1 2 3)' },
    {
      expected: '&quot;Segoe UI&quot;, &#39;Open Sans&#39;, sans-serif',
      value: `"Segoe UI", 'Open Sans', sans-serif`,
    },
  ])('takes $value', ({ expected, value }) => {
    expect(toStyleValue({ name: 'textColor', value })).toBe(expected);
  });

  it.each([
    '',
    'red;background:blue',
    'red"><script>',
    'url(https://evil.test/a)',
    'red/**/',
    String.raw`re\64`,
    'red\n',
  ])('refuses %j and names the option', (value) => {
    expect(() => toStyleValue({ name: 'textColor', value })).toThrow(
      /^textColor may hold only/,
    );
  });
});
