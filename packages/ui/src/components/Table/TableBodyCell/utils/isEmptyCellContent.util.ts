import type { ReactNode } from 'react';

import { isValidElement } from 'react';

import { isEmptyCellValue } from '#ui/components/Table/cellRenderers/isEmptyCellValue.util';
import { TableCellText } from '#ui/components/Table/TableCellText/TableCellText.component';

export const isEmptyCellContent = (content: ReactNode) => {
  const shown =
    isValidElement<{ readonly children?: ReactNode }>(content) &&
    content.type === TableCellText
      ? content.props.children
      : content;

  return isEmptyCellValue(shown);
};
