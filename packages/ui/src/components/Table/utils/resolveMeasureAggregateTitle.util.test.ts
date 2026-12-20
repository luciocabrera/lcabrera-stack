import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { resolveMeasureAggregateTitle } from './resolveMeasureAggregateTitle.util';

describe('resolveMeasureAggregateTitle', () => {
  it('says nothing on the column that declares the aggregates', () => {
    expect(
      resolveMeasureAggregateTitle({
        isMeasure: false,
        target: 'function',
        translations: DEFAULT_TRANSLATIONS.table,
      }),
    ).toBeUndefined();
    expect(
      resolveMeasureAggregateTitle({
        isMeasure: false,
        target: 'clear',
        translations: DEFAULT_TRANSLATIONS.table,
      }),
    ).toBeUndefined();
  });

  it('states the band a function toggle reaches from a measure', () => {
    expect(
      resolveMeasureAggregateTitle({
        isMeasure: true,
        target: 'function',
        translations: DEFAULT_TRANSLATIONS.table,
      }),
    ).toBe(
      `Applies to the whole band: ${DEFAULT_TRANSLATIONS.table.measureScope}.`,
    );
  });

  it('warns that clearing from a measure takes every sibling with it', () => {
    const title = resolveMeasureAggregateTitle({
      isMeasure: true,
      target: 'clear',
      translations: DEFAULT_TRANSLATIONS.table,
    });

    expect(title).toBe(
      `Clears every measure in the band: ${DEFAULT_TRANSLATIONS.table.measureScope}.`,
    );
    expect(title).toContain('every measure');
  });
});
