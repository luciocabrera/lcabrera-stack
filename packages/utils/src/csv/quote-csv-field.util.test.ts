import { expect, it } from 'vite-plus/test';

import { quoteCsvField } from './quote-csv-field.util';

it.each([
  { expected: 'plain', text: 'plain' },
  { expected: '', text: '' },
  { expected: ' spaced ', text: ' spaced ' },
  { expected: '"a,b"', text: 'a,b' },
  { expected: '"say ""hi"" twice"', text: 'say "hi" twice' },
  { expected: '"one\ntwo"', text: 'one\ntwo' },
  { expected: '"one\rtwo"', text: 'one\rtwo' },
  { expected: 'a;b', text: 'a;b' },
])('writes $text as $expected', ({ expected, text }) => {
  expect(quoteCsvField({ separator: ',', text })).toBe(expected);
});

it('quotes for the separator in use', () => {
  expect(quoteCsvField({ separator: ';', text: 'a;b' })).toBe('"a;b"');
  expect(quoteCsvField({ separator: ';', text: 'a,b' })).toBe('a,b');
});
