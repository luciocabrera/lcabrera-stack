import * as stylex from '@stylexjs/stylex';
import { use } from 'react';

import type { TableContentProps } from './TableContent.types';

import { useGetTableIsPinnedPanelUnmeasured } from '../contexts/TableConfig/meta/selectors';
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { TableWrapperContext } from '../contexts/TableWrapper/TableWrapperContext.context';
import { TableActiveFilters } from '../TableActiveFilters/TableActiveFilters.component';
import { TableBase } from '../TableBase';
import { TableBody } from '../TableBody';
import { TableDrawersSection } from '../TableDrawersSection';
import { unmeasuredPanelStyles } from '../TableDrawersSection/unmeasuredPanel.stylex';
import { TableHeader } from '../TableHeader';
import { TableQuickFilters } from '../TableQuickFilters/TableQuickFilters.component';
import { TableTitle } from '../TableTitle';
import { styles } from './TableContent.stylex';
import { TableTitleActions } from './TableTitleActions/TableTitleActions.component';
import { useTableContentRuntime } from './useTableContentRuntime.hook';

export const TableContent = <TData extends Record<string, unknown>, TResponse>({
  actions,
  customStylex,
  dataSelector,
  dataTotalSelector,
  footer,
  icon,
  onLoadMore,
  tableProps,
}: TableContentProps<TData, TResponse>) => {
  const { activeFilterChips } = use(TablePresentationContext);
  const {
    containerRef,
    isLoading,
    isRounded,
    restoredScroll,
    sentinelRef,
    wrapperRef,
  } = useTableContentRuntime<TData, TResponse>({
    dataSelector,
    dataTotalSelector,
    onLoadMore,
  });
  const isPanelUnmeasured = useGetTableIsPinnedPanelUnmeasured();
  const wrapperContextValue = { containerRef, wrapperRef };

  return (
    <TableWrapperContext value={wrapperContextValue}>
      <div
        ref={wrapperRef}
        {...stylex.props(
          styles.wrapper,
          isPanelUnmeasured && unmeasuredPanelStyles.wrapper,
        )}
      >
        <div
          data-rounded={String(isRounded)}
          {...stylex.props(
            styles.outerContainer,
            isRounded && styles.rounded,
            isPanelUnmeasured && unmeasuredPanelStyles.frame,
          )}
        >
          <TableTitle
            actions={<TableTitleActions actions={actions} />}
            icon={icon}
          />
          <TableQuickFilters />
          {activeFilterChips !== undefined && <TableActiveFilters />}
          <div
            data-scroll-locked={String(isLoading)}
            ref={containerRef}
            {...stylex.props(
              styles.container,
              isLoading && styles.containerLocked,
            )}
            data-testid='table-scroll-container'
          >
            <TableBase
              {...tableProps}
              customStylex={customStylex}
              footer={footer}
            >
              <TableHeader />
              <TableBody
                restoredScroll={restoredScroll}
                tableContainerRef={containerRef}
              />
            </TableBase>
            <div
              aria-hidden
              ref={sentinelRef}
              {...stylex.props(styles.sentinel)}
              data-testid='table-scroll-sentinel'
            />
          </div>
        </div>
        <TableDrawersSection />
      </div>
    </TableWrapperContext>
  );
};
