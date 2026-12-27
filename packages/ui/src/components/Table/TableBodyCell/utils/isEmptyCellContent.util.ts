import type { ReactNode } from 'react';

import { isValidElement } from 'react';

import { isEmptyCellValue } from '#ui/components/Table/cellRenderers/isEmptyCellValue.util';
import { TableCellText } from '#ui/components/Table/TableCellText/TableCellText.component';
import { TableCheckDisplay } from '#ui/components/Table/TableCheckDisplay';

type PackageElementProps = {
  readonly children?: ReactNode;
  readonly value?: unknown;
};

const readShown = (content: ReactNode): unknown => {
  if (!isValidElement<PackageElementProps>(content)) return content;
  if (content.type === TableCellText) return readShown(content.props.children);

  return content.type === TableCheckDisplay ? content.props.value : content;
};

export const isEmptyCellContent = (content: ReactNode) =>
  isEmptyCellValue(readShown(content));
