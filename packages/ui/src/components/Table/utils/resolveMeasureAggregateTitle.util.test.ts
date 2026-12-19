import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_LABELS } from '#ui/contexts/LabelsContext';

import { resolveMeasureAggregateTitle } from './resolveMeasureAggregateTitle.util';

describe('resolveMeasureAggregateTitle', () => {
  it('says nothing on the column that declares the aggregates', () => {
    expect(
      resolveMeasureAggregateTitle({
        isMeasure: false,
        labels: DEFAULT_LABELS.table,
        target: 'function',
      }),
    ).toBeUndefined();
    expect(
      resolveMeasureAggregateTitle({
        isMeasure: false,
        labels: DEFAULT_LABELS.table,
        target: 'clear',
      }),
    ).toBeUndefined();
  });

  it('states the band a function toggle reaches from a measure', () => {
    expect(
      resolveMeasureAggregateTitle({
        isMeasure: true,
        labels: DEFAULT_LABELS.table,
        target: 'function',
      }),
    ).toBe(`Applies to the whole band: ${DEFAULT_LABELS.table.measureScope}.`);
  });

  it('warns that clearing from a measure takes every sibling with it', () => {
    const title = resolveMeasureAggregateTitle({
      isMeasure: true,
      labels: DEFAULT_LABELS.table,
      target: 'clear',
    });

    expect(title).toBe(
      `Clears every measure in the band: ${DEFAULT_LABELS.table.measureScope}.`,
    );
    expect(title).toContain('every measure');
  });
});
