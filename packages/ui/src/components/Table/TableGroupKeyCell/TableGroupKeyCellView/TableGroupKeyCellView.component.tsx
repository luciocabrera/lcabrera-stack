import * as stylex from '@stylexjs/stylex';

import { TableGroupDisclosure } from '#ui/components/Table/TableGroupDisclosure';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';

import type { TableGroupKeyCellViewProps } from './TableGroupKeyCellView.types';

import { tableGroupKeyCellStyles } from '../TableGroupKeyCell.stylex';
import { TableGroupKeyLink } from '../TableGroupKeyLink';
import { TableGroupRowCount } from '../TableGroupRowCount/TableGroupRowCount.component';
import { resolveGroupKeyCellDisclosure } from '../utils/resolveGroupKeyCellDisclosure.util';

export const TableGroupKeyCellView = ({
  columnKey,
  content,
  disclosure,
  groupingKeys,
  isCarried,
  isInnermost,
  summary,
  text,
}: TableGroupKeyCellViewProps) => {
  if (isCarried)
    return (
      <span
        {...stylex.props(accessibility.visuallyHidden)}
        data-testid='table-group-key-carried'
      >
        {text}
      </span>
    );

  const control = resolveGroupKeyCellDisclosure({ columnKey, disclosure });

  return (
    <span
      {...stylex.props(tableGroupKeyCellStyles.container)}
      data-testid='table-group-key-cell'
    >
      <TableGroupDisclosure
        disclosure={control?.disclosure}
        path={control?.path ?? summary.path}
      />
      <span
        {...stylex.props(
          tableGroupKeyCellStyles.text,
          summary.isSubtotal && tableGroupKeyCellStyles.subtotalText,
        )}
        title={text}
      >
        {isInnermost ? (
          <TableGroupKeyLink
            groupingKeys={groupingKeys}
            summary={summary}
            text={content}
          />
        ) : (
          content
        )}
      </span>
      {Boolean(isInnermost) && <TableGroupRowCount count={summary.count} />}
    </span>
  );
};
