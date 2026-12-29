import * as stylex from '@stylexjs/stylex';

import { skeleton } from '#ui/design-system/tokens/commons.stylex';

import type { TableBodyCellProps } from './TableBodyCell.types';

import { TableBodyCardContent } from './TableBodyCardContent/TableBodyCardContent.component';
import { useTableBodyCellSemantics } from './useTableBodyCellSemantics.hook';
import {
  detectDataType,
  getCellStyleProps,
  isTextCellContent,
  renderDisplayedContent,
  resolveCellContent,
  resolveCellRowSpan,
  resolveContentCard,
} from './utils';

export const TableBodyCell = <TData extends Record<string, unknown>>({
  cellLayout,
  children,
  columnKey,
  customStylex,
  dataType: dataTypeProp,
  format,
  isLoadingState = false,
  label,
  locale,
  minWidth,
  pinInfo,
  rowIndex,
  rowKey,
  value,
  width,
  ...rest
}: TableBodyCellProps<TData>) => {
  const hasCustomContent = children !== undefined;
  const dataType = dataTypeProp ?? detectDataType(value);
  const isAlignedByDataType = !hasCustomContent || dataTypeProp !== undefined;
  const { cellProps, cellRef } = useTableBodyCellSemantics({
    columnKey,
    rowIndex,
    rowKey,
  });

  const content = resolveCellContent({
    children,
    dataType,
    format,
    label,
    locale,
    value,
  });
  const card = resolveContentCard({
    card: cellLayout?.card,
    content,
    isLoadingState,
  });

  return (
    <td
      data-column-key={String(columnKey)}
      data-pin-side={pinInfo?.side}
      data-testid='table-body-cell'
      rowSpan={resolveCellRowSpan(cellLayout?.place)}
      {...rest}
      {...cellProps}
      ref={cellRef}
      {...getCellStyleProps({
        ...cellLayout,
        card,
        customStylex,
        dataType,
        isAlignedByDataType,
        isTextContent: !hasCustomContent || isTextCellContent(content),
        minWidth,
        pinInfo,
        width,
      })}
    >
      {Boolean(isLoadingState) && (
        <div {...stylex.props(skeleton.loadingOverlay)}>
          <div {...stylex.props(skeleton.shimmerWave)} />
        </div>
      )}
      <TableBodyCardContent
        card={card}
        isLabelInContent={!hasCustomContent && dataType === 'boolean'}
      >
        {renderDisplayedContent({
          content,
          dataType,
          hasCustomContent,
          isInCard: card !== undefined,
        })}
      </TableBodyCardContent>
    </td>
  );
};
