import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import {
  DEFAULT_MAX_AGGREGATE_COLUMN_WIDTH,
  DEFAULT_MIN_AGGREGATE_COLUMN_WIDTH,
  DEFAULT_MIN_COLUMN_WIDTH,
} from '../Table.constants';
import { resolveMeasureWidths } from './resolveMeasureWidths.util';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('resolveMeasureWidths', () => {
  it('is the grouped band where columns do not grow with their cells', () => {
    expect(resolveMeasureWidths({ minWidth: 90 })).toStrictEqual({
      maxWidth: DEFAULT_MAX_AGGREGATE_COLUMN_WIDTH,
      minWidth: DEFAULT_MIN_AGGREGATE_COLUMN_WIDTH,
    });
  });

  it('starts from the table-wide minimum where they do, and fits the heading', () => {
    expect(resolveMeasureWidths({ isContentSized: true })).toStrictEqual({
      isContentSized: true,
      maxWidth: DEFAULT_MAX_AGGREGATE_COLUMN_WIDTH,
      minWidth: DEFAULT_MIN_COLUMN_WIDTH,
      shouldFitLabel: true,
    });
  });

  it('takes the least width of the measured column before the one of the build', () => {
    vi.stubEnv('VITE_TABLE_AGGREGATE_MIN_WIDTH', '120');

    expect(resolveMeasureWidths({ isContentSized: true }).minWidth).toBe(120);
    expect(
      resolveMeasureWidths({ isContentSized: true, minWidth: 90 }).minWidth,
    ).toBe(90);
  });

  it('keeps room to be resized when its least width is above the band', () => {
    expect(
      resolveMeasureWidths({ isContentSized: true, minWidth: 700 }).maxWidth,
    ).toBe(1100);
  });
});
