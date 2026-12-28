import type { ReactNode } from 'react';

import { isValidElement } from 'react';

import { TableCellText } from '#ui/components/Table/TableCellText/TableCellText.component';

export const isTextCellContent = (content: ReactNode) =>
  isValidElement(content)
    ? content.type === TableCellText
    : typeof content !== 'object';
