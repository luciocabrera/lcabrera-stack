import { describe, expect, it } from 'vite-plus/test';

import { formatCellText } from './formatCellText.util';

describe('formatCellText', () => {
  it.each([
    { dataType: 'currency', text: '$ 1,500.50', value: 1500.5 },
    { dataType: 'number', text: '1,500.5', value: '1500.5' },
    { dataType: 'date', text: 'Jan 3, 2027', value: '2027-01-03' },
    { dataType: 'string', text: 'oak', value: 'oak' },
  ] as const)('writes a $dataType as $text', ({ dataType, text, value }) => {
    expect(formatCellText({ dataType, locale: 'en-US', value })).toBe(text);
  });

  it.each(['currency', 'number'] as const)(
    'writes nothing for a %s that is not a number',
    (dataType) => {
      expect(formatCellText({ dataType, value: Number.NaN })).toBe('');
    },
  );
});
