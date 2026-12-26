import { describe, expect, it } from 'vite-plus/test';

import { TABLE_PLACEHOLDER_ROW } from '../Table.constants';
import { generatePlaceholderData } from '../TableBody/utils';
import { isTablePlaceholderRow } from './isTablePlaceholderRow.util';

describe('isTablePlaceholderRow', () => {
  it('knows a generated row from a real row with the same empty fields', () => {
    const [placeholder = {}] = generatePlaceholderData({
      columns: [{ key: 'name' }],
      rowCount: 1,
    });

    expect(isTablePlaceholderRow(placeholder)).toBe(true);
    expect(isTablePlaceholderRow({ name: '' })).toBe(false);
  });

  it('names the marker for whoever inspects a row', () => {
    expect(TABLE_PLACEHOLDER_ROW.description).toBe('tablePlaceholderRow');
  });
});
