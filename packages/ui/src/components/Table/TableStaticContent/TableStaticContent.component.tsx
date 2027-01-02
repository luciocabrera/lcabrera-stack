import * as stylex from '@stylexjs/stylex';
import { use, useRef } from 'react';

import { scrollRoom } from '#ui/design-system/tokens/scrollRoom.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableStaticContentProps } from './TableStaticContent.types';

import { useSyncColumnAxisColumns } from '../contexts/TableConfig/grouping/actions';
import { useGetTableTitlePlural } from '../contexts/TableConfig/meta/selectors';
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { TableWrapperContext } from '../contexts/TableWrapper/TableWrapperContext.context';
import { useActionsExtraWidth } from '../hooks/useActionsExtraWidth.hook';
import { useTableHeaderHeight } from '../hooks/useTableHeaderHeight.hook';
import { useTableScrollRestoration } from '../hooks/useTableScrollRestoration.hook';
import { TableBase } from '../TableBase';
import { TableCardsSort } from '../TableCardsSort/TableCardsSort.component';
import { TableHeader } from '../TableHeader';
import { TablePageEnd } from '../TablePageEnd/TablePageEnd.component';
import { TableStaticBody } from '../TableStaticBody/TableStaticBody.component';
import { getScrollRegionProps } from './getScrollRegionProps.util';
import { TableCornerBar } from './TableCornerBar/TableCornerBar.component';
import { tableStaticContentStyles as styles } from './TableStaticContent.stylex';
import { TableStaticFrame } from './TableStaticFrame/TableStaticFrame.component';
import { TableStaticHeading } from './TableStaticHeading/TableStaticHeading.component';
import { useCardsLayout } from './useCardsLayout.hook';

export const TableStaticContent = <
  TData extends Record<string, unknown>,
  TResponse,
>({
  actions,
  customStylex,
  dataSelector,
  dataTotalSelector,
  footer,
  icon,
  onLoadMore,
  shouldFillHeight = false,
  tableProps,
}: TableStaticContentProps<TData, TResponse>) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { cardsStylex, hasCards, hasCorner, hasSortAbove, scrollBarStylex } =
    useCardsLayout();
  const isResizable = use(TablePresentationContext).features.resize;
  const title = useGetTableTitlePlural();
  const { table } = useTranslations();
  const actionsExtraWidth = useActionsExtraWidth({ containerRef });
  const headerHeight = useTableHeaderHeight({
    containerRef,
    isEnabled: shouldFillHeight || hasCorner,
  });

  const pageEnd = onLoadMore && (
    <TablePageEnd<TData, TResponse>
      dataSelector={dataSelector}
      dataTotalSelector={dataTotalSelector}
      onLoadMore={onLoadMore}
      scrollContainerRef={shouldFillHeight ? containerRef : undefined}
    />
  );

  useTableScrollRestoration({
    containerRef,
    isEnabled: shouldFillHeight,
    isResetAfterLoad: onLoadMore !== undefined,
  });
  useSyncColumnAxisColumns();

  return (
    <TableWrapperContext value={{ containerRef, wrapperRef }}>
      <TableStaticFrame
        hasCards={hasCards}
        shouldFillHeight={shouldFillHeight}
        wrapperRef={wrapperRef}
      >
        <TableStaticHeading actions={actions} icon={icon} />
        {Boolean(hasCorner) && (
          <TableCornerBar
            customStylex={cardsStylex}
            headerHeight={headerHeight}
          />
        )}
        <div
          data-testid='table-scroll-container'
          ref={containerRef}
          {...(shouldFillHeight &&
            getScrollRegionProps({
              fallbackLabel: table.scrollArea,
              tableProps,
              title,
            }))}
          {...stylex.props(
            styles.container,
            actionsExtraWidth !== 0 &&
              styles.actionsExtraWidth(actionsExtraWidth),
            scrollBarStylex,
            hasCorner && isResizable && styles.cornerScroll,
            cardsStylex,
            shouldFillHeight && [
              styles.containerFill(headerHeight),
              scrollRoom.endEdge,
            ],
          )}
        >
          {Boolean(hasSortAbove) && <TableCardsSort />}
          <TableBase
            {...tableProps}
            customStylex={[shouldFillHeight && styles.tableFill, customStylex]}
            footer={footer}
          >
            <TableHeader />
            <TableStaticBody />
          </TableBase>
          {Boolean(shouldFillHeight) && pageEnd}
        </div>
        {!shouldFillHeight && pageEnd}
      </TableStaticFrame>
    </TableWrapperContext>
  );
};
