import { describe, expect, it } from 'vite-plus/test';

import { getInitials } from './getInitials.util';

const ACUTE = String.fromCodePoint(0x3_01);

describe('getInitials', () => {
  it.each([
    { expected: 'A', name: 'Ana' },
    { expected: 'AC', name: 'ana de la cruz' },
    { expected: 'RV', name: '  Robin   Vos ' },
    { expected: 'ÉÅ', name: 'Élodie Ångström' },
    { expected: `E${ACUTE}V`, name: `E${ACUTE}lodie Vos` },
    { expected: 'SR', name: 'Sam (reception)' },
    { expected: 'SV', name: 'Sam - Vos -' },
    { expected: 'R2', name: 'Room 2' },
    { expected: '李小', name: '李 小龙' },
    { expected: '', name: '' },
    { expected: '', name: '- !' },
  ])('writes "$name" as "$expected"', ({ expected, name }) => {
    expect(getInitials(name)).toBe(expected);
  });
});
