import { describe, expect, it } from 'vite-plus/test';

import { TableCellText } from '#ui/components/Table/TableCellText/TableCellText.component';

import { isEmptyCellContent } from './isEmptyCellContent.util';

describe('isEmptyCellContent', () => {
  it.each([
    { content: null, isEmpty: true },
    { content: undefined, isEmpty: true },
    { content: '', isEmpty: true },
    { content: <TableCellText>{''}</TableCellText>, isEmpty: true },
    { content: 0, isEmpty: false },
    { content: false, isEmpty: false },
    { content: 'a', isEmpty: false },
    { content: <TableCellText>a</TableCellText>, isEmpty: false },
    { content: <span />, isEmpty: false },
  ])('is $isEmpty for case %#', ({ content, isEmpty }) => {
    expect(isEmptyCellContent(content)).toBe(isEmpty);
  });
});
