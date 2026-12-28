import { describe, expect, it } from 'vite-plus/test';

import { isMailbox } from './is-mailbox.util.ts';

const LINE_BREAKS = [
  '\n',
  '\r',
  '\r\n',
  '\v',
  '\f',
  ...[0x85, 0x20_28, 0x20_29].map((code) => String.fromCodePoint(code)),
];

describe('isMailbox', () => {
  it.each([
    'a@acme.example',
    'first.last+tag@mail.acme.example',
    '<a@acme.example>',
    'Acme <a@acme.example>',
    '"Acme, Inc." <a@acme.example>',
  ])('takes %s', (value) => {
    expect(isMailbox(value)).toBe(true);
  });

  it.each([
    '',
    'acme.example',
    'a@acme',
    'a@acme..example',
    'a@.example',
    '@acme.example',
    'a@b@acme.example',
    'a @acme.example',
    'a@acme.example,b@acme.example',
    'a@acme.example;b',
    'a@acme.example>',
    'Acme <a@acme.example',
    'Acme <a@acme.example> <b@acme.example>',
  ])('refuses %j', (value) => {
    expect(isMailbox(value)).toBe(false);
  });

  it.each(LINE_BREAKS)(
    'refuses the line break %j in the name or after the address',
    (lineBreak) => {
      expect(isMailbox(`Ac${lineBreak}me <a@acme.example>`)).toBe(false);
      expect(isMailbox(`a@acme.example${lineBreak}`)).toBe(false);
    },
  );
});
