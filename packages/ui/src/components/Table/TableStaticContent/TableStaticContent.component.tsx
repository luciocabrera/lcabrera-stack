import * as stylex from '@stylexjs/stylex';
import { use, useRef } from 'react';

import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableStaticContentProps } from './TableStaticContent.types';

import { useSyncColumnAxisColumns } from '../contexts/TableConfig/grouping/actions';
import {
  useGetTableIsRounded,
  useGetTableTitlePlural,
} from '../contexts/TableConfig/meta/selectors';
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { TableWrapperContext } from '../contexts/TableWrapper/TableWrapperContext.context';
import { useHasTableCards } from '../hooks';
import { useActionsExtraWidth } from '../hooks/useActionsExtraWidth.hook';
import { useTableHeaderHeight } from '../hooks/useTableHeaderHeight.hook';
import { useTableView } from '../hooks/useTableView.hook';
import { TableBase } from '../TableBase';
import { TableCardsSort } from '../TableCardsSort/TableCardsSort.component';
import { TableTitleActions } from '../TableContent/TableTitleActions/TableTitleActions.component';
import { TableDrawersSection } from '../TableDrawersSection';
import { TableHeader } from '../TableHeader';
import { TableStaticBody } from '../TableStaticBody/TableStaticBody.component';
import { TableTitle } from '../TableTitle';
import { TableViewSwitch } from '../TableViewSwitch/TableViewSwitch.component';
import { getScrollRegionProps } from './getScrollRegionProps.util';
import {
  cardsAlways,
  cardsBelow,
  tableStaticContentStyles as styles,
} from './TableStaticContent.stylex';

export const TableStaticContent = <
  TData extends Record<string, unknown>,
  TResponse,
>({
  actions,
  customStylex,
  footer,
  icon,
  shouldFillHeight = false,
  tableProps,
}: TableStaticContentProps<TData, TResponse>) => {
  const { compactBelow, features, viewSwitchKey } = use(
    TablePresentationContext,
  );
  const view = useTableView();
  const isRounded = useGetTableIsRounded();
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const hasCards = useHasTableCards();
  const cardsSort = features.columnMenu ? <TableCardsSort /> : undefined;
  const viewSwitch =
    viewSwitchKey === undefined ? undefined : (
      <TableViewSwitch viewSwitchKey={viewSwitchKey} />
    );
  const title = useGetTableTitlePlural();
  const { table } = useTranslations();
  const actionsExtraWidth = useActionsExtraWidth({ containerRef });
  const headerHeight = useTableHeaderHeight({
    containerRef,
    isEnabled: shouldFillHeight,
  });

  useSyncColumnAxisColumns();

  return (
    <TableWrapperContext value={{ containerRef, wrapperRef }}>
      <div
        data-layout='static'
        ref={wrapperRef}
        {...stylex.props(
          styles.wrapper,
          isRounded && styles.rounded,
          shouldFillHeight && styles.wrapperFill,
        )}
      >
        <TableTitle
          actions={
            <>
              {viewSwitch}
              <TableTitleActions actions={actions} />
            </>
          }
          icon={icon}
        />
        {viewSwitch !== undefined && !features.toolbar && (
          <div {...stylex.props(styles.viewBar)}>{viewSwitch}</div>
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
            hasCards && [
              styles.cards,
              view === 'adaptive'
                ? cardsBelow[compactBelow]
                : cardsAlways[view],
            ],
            shouldFillHeight && styles.containerFill(headerHeight),
          )}
        >
          {hasCards && cardsSort}
          <TableBase
            {...tableProps}
            customStylex={[shouldFillHeight && styles.tableFill, customStylex]}
            footer={footer}
          >
            <TableHeader />
            <TableStaticBody />
          </TableBase>
        </div>
        <TableDrawersSection />
      </div>
    </TableWrapperContext>
  );
};
