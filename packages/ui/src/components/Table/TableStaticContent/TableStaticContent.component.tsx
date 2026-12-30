import * as stylex from '@stylexjs/stylex';
import { useRef } from 'react';

import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableStaticContentProps } from './TableStaticContent.types';

import { useSyncColumnAxisColumns } from '../contexts/TableConfig/grouping/actions';
import {
  useGetTableIsRounded,
  useGetTableTitlePlural,
} from '../contexts/TableConfig/meta/selectors';
import { TableWrapperContext } from '../contexts/TableWrapper/TableWrapperContext.context';
import { useActionsExtraWidth } from '../hooks/useActionsExtraWidth.hook';
import { useTableHeaderHeight } from '../hooks/useTableHeaderHeight.hook';
import { TableBase } from '../TableBase';
import { TableCardsSort } from '../TableCardsSort/TableCardsSort.component';
import { TableDrawersSection } from '../TableDrawersSection';
import { TableHeader } from '../TableHeader';
import { TablePageEnd } from '../TablePageEnd/TablePageEnd.component';
import { TableStaticBody } from '../TableStaticBody/TableStaticBody.component';
import { getScrollRegionProps } from './getScrollRegionProps.util';
import { TableCornerBar } from './TableCornerBar/TableCornerBar.component';
import { tableStaticContentStyles as styles } from './TableStaticContent.stylex';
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
  const isRounded = useGetTableIsRounded();
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { cardsStylex, hasCards, hasCorner, hasSortAbove } = useCardsLayout();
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

  useSyncColumnAxisColumns();

  return (
    <TableWrapperContext value={{ containerRef, wrapperRef }}>
      <div
        data-layout='static'
        ref={wrapperRef}
        {...stylex.props(
          styles.wrapper,
          isRounded && styles.rounded,
          shouldFillHeight ? styles.wrapperFill : styles.wrapperAuto,
        )}
      >
        <div
          {...stylex.props(
            styles.frame,
            hasCards && styles.box,
            isRounded && styles.rounded,
            shouldFillHeight ? styles.frameFill : styles.frameAuto,
          )}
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
              cardsStylex,
              shouldFillHeight && styles.containerFill(headerHeight),
            )}
          >
            {Boolean(hasSortAbove) && <TableCardsSort />}
            <TableBase
              {...tableProps}
              customStylex={[
                shouldFillHeight && styles.tableFill,
                customStylex,
              ]}
              footer={footer}
            >
              <TableHeader />
              <TableStaticBody />
            </TableBase>
            {Boolean(shouldFillHeight) && pageEnd}
          </div>
          {!shouldFillHeight && pageEnd}
        </div>
        <TableDrawersSection />
      </div>
    </TableWrapperContext>
  );
};
