import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { TABLE_COLUMN_LAYOUT_LOCK_LABELS } from '../Table.constants';
import { resolveColumnPinningTitle } from './resolveColumnPinningTitle.util';

describe('resolveColumnPinningTitle', () => {
  it('says nothing where no lock applies', () => {
    expect(
      resolveColumnPinningTitle({
        layoutLock: undefined,
        translations: DEFAULT_TRANSLATIONS,
      }),
    ).toBeUndefined();
  });

  it('states the refusal on a group key', () => {
    expect(
      resolveColumnPinningTitle({
        layoutLock: 'group-key',
        translations: DEFAULT_TRANSLATIONS,
      }),
    ).toBe(
      `Cannot pin this column: ${TABLE_COLUMN_LAYOUT_LOCK_LABELS['group-key']}.`,
    );
  });

  it('states the band a measure carries, rather than a refusal', () => {
    const title = resolveColumnPinningTitle({
      layoutLock: 'measure',
      translations: DEFAULT_TRANSLATIONS,
    });

    expect(title).toBe(
      `Applies to the whole band: ${TABLE_COLUMN_LAYOUT_LOCK_LABELS.measure}.`,
    );
    expect(title).not.toContain('Cannot');
  });
});
