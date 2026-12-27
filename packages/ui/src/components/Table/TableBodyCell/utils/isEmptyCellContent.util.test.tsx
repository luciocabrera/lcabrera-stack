import { describe, expect, it } from 'vite-plus/test';

import { TableCellText } from '#ui/components/Table/TableCellText/TableCellText.component';
import { TableCheckDisplay } from '#ui/components/Table/TableCheckDisplay';

import { isEmptyCellContent } from './isEmptyCellContent.util';

describe('isEmptyCellContent', () => {
  it.each([
    { content: null, isEmpty: true },
    { content: undefined, isEmpty: true },
    { content: '', isEmpty: true },
    { content: <TableCellText>{''}</TableCellText>, isEmpty: true },
    { content: <TableCheckDisplay value={null} />, isEmpty: true },
    { content: <TableCheckDisplay value={undefined} />, isEmpty: true },
    { content: <TableCheckDisplay value='' />, isEmpty: true },
    {
      content: (
        <TableCellText>
          <TableCheckDisplay value={null} />
        </TableCellText>
      ),
      isEmpty: true,
    },
    { content: <TableCheckDisplay value={false} />, isEmpty: false },
    { content: 0, isEmpty: false },
    { content: false, isEmpty: false },
    { content: 'a', isEmpty: false },
    { content: <TableCellText>a</TableCellText>, isEmpty: false },
    { content: <span />, isEmpty: false },
  ])('is $isEmpty for case %#', ({ content, isEmpty }) => {
    expect(isEmptyCellContent(content)).toBe(isEmpty);
  });
});
