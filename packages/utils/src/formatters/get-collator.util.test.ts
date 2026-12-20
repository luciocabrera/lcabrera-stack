import { describe, expect, it, vi } from 'vite-plus/test';

import { getCollator } from './get-collator.util';

const sortWords = (locale: string) =>
  ['Öster', 'Zebra', 'Apelsin', 'Ärlig', 'Ål'].toSorted(
    getCollator({ locale }).compare,
  );

describe('getCollator', () => {
  it('puts å, ä and ö after z in Swedish', () => {
    expect(sortWords('sv')).toStrictEqual([
      'Apelsin',
      'Zebra',
      'Ål',
      'Ärlig',
      'Öster',
    ]);
  });

  it('puts them next to a and o in German', () => {
    expect(sortWords('de')).toStrictEqual([
      'Ål',
      'Apelsin',
      'Ärlig',
      'Öster',
      'Zebra',
    ]);
  });

  it('passes the options on and keeps them apart', () => {
    expect(getCollator({ options: { numeric: true } }).compare('9', '10')).toBe(
      -1,
    );
    expect(getCollator({}).compare('9', '10')).toBe(1);
  });

  it('reuses the collator of a locale', () => {
    expect(getCollator({ locale: 'sv' })).toBe(getCollator({ locale: 'sv' }));
  });

  it('falls back to the default locale', () => {
    expect(getCollator({ locale: 'zz' })).toBe(getCollator({}));
    expect(getCollator({}).resolvedOptions().locale).toBe('en-US');
  });

  it('asks for the default locale where the runtime cannot sort in the one given', () => {
    const create = vi.spyOn(Intl, 'Collator');

    getCollator({ locale: 'is' });

    expect(create).toHaveBeenCalledWith(['is', 'en-US'], undefined);
    create.mockRestore();
  });
});
