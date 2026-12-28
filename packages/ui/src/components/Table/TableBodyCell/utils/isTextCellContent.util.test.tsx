import { describe, expect, it } from 'vite-plus/test';

import { TableCellText } from '#ui/components/Table/TableCellText/TableCellText.component';

import { isTextCellContent } from './isTextCellContent.util';

describe('isTextCellContent', () => {
  it.each(['Price', 12])('takes %s as text', (content) => {
    expect(isTextCellContent(content)).toBe(true);
  });

  it('takes the text cell of the package as text, and no other element', () => {
    expect(isTextCellContent(<TableCellText>Price</TableCellText>)).toBe(true);
    expect(isTextCellContent(<button type='button'>Price</button>)).toBe(false);
    expect(isTextCellContent(['Price'])).toBe(false);
  });
});
