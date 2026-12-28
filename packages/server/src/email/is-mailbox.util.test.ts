import { describe, expect, it } from 'vite-plus/test';

import { isMailbox } from './is-mailbox.util.ts';

const LINE_BREAKS = [
  { codes: [10], name: 'LF' },
  { codes: [13], name: 'CR' },
  { codes: [13, 10], name: 'CRLF' },
  { codes: [11], name: 'VT' },
  { codes: [12], name: 'FF' },
  { codes: [0x85], name: 'NEL' },
  { codes: [0x20_28], name: 'LS' },
  { codes: [0x20_29], name: 'PS' },
].map(({ codes, name }) => ({
  lineBreak: String.fromCodePoint(...codes),
  name,
}));

describe('isMailbox', () => {
  it.each([
    'a@acme.example',
    'first.last+tag@mail.acme.example',
    '<a@acme.example>',
    'Acme <a@acme.example>',
    '"Acme, Inc." <a@acme.example>',
    '"Doe: Jane; a@b"<a@acme.example>',
    "Zoë O'Neil-Núñez Jr. & Co. (Sales) <a@acme.example>",
    "o'neil@acme.example",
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
    'one@a.example, Two <two@b.example>',
    'one@a.example Two <two@b.example>',
    'Doe, Jane <jane@acme.example>',
    'One; Two <two@b.example>',
    'Team: Two <two@b.example>',
    'Team:two@b.example',
    '"Two <two@b.example>',
    'Two" <two@b.example>',
    '"One" "Two" <two@b.example>',
    '"One", Two <two@b.example>',
    'One "Two" <two@b.example>',
    String.raw`"One\" <two@b.example>`,
    String.raw`One\ <two@b.example>`,
    '"two@b.example',
    '"one"@b.example',
    '(one)two@b.example',
    'one@[10.0.0.1]',
  ])('refuses %j', (value) => {
    expect(isMailbox(value)).toBe(false);
  });

  it.each(LINE_BREAKS)(
    'refuses a $name in the name or after the address',
    ({ lineBreak }) => {
      expect(isMailbox(`Ac${lineBreak}me <a@acme.example>`)).toBe(false);
      expect(isMailbox(`a@acme.example${lineBreak}`)).toBe(false);
    },
  );
});
