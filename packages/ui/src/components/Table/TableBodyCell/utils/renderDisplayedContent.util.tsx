import type { ReactNode } from 'react';

import * as stylex from '@stylexjs/stylex';

import type { TableColumnDataType } from '#ui/components/Table/Table.types';

import { tableBodyCellStyles } from '../TableBodyCell.stylex';

type RenderDisplayedContentArgs = {
  readonly content: ReactNode;
  readonly dataType: TableColumnDataType;
  readonly hasCustomContent: boolean;
  readonly isInCard?: boolean;
};

export const renderDisplayedContent = ({
  content,
  dataType,
  hasCustomContent,
  isInCard = false,
}: RenderDisplayedContentArgs) => {
  if (hasCustomContent) {
    return content;
  }

  return (
    <span
      title={typeof content === 'string' ? content : undefined}
      {...stylex.props(
        tableBodyCellStyles.textContent,
        isInCard && tableBodyCellStyles.textContentCards,
        dataType === 'boolean' && tableBodyCellStyles.booleanContent,
      )}
    >
      {content}
    </span>
  );
};
