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
import { useTableHeaderHeight } from '../hooks/useTableHeaderHeight.hook';
import { TableBase } from '../TableBase';
import { TableCardsSort } from '../TableCardsSort/TableCardsSort.component';
import { TableTitleActions } from '../TableContent/TableTitleActions/TableTitleActions.component';
import { TableDrawersSection } from '../TableDrawersSection';
import { TableHeader } from '../TableHeader';
import { TableStaticBody } from '../TableStaticBody/TableStaticBody.component';
import { TableTitle } from '../TableTitle';
import { getScrollRegionProps } from './getScrollRegionProps.util';
import {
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
  const { compactBelow, features } = use(TablePresentationContext);
  const isRounded = useGetTableIsRounded();
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const hasCards = useHasTableCards();
  const cardsSort = features.columnMenu ? <TableCardsSort /> : undefined;
  const title = useGetTableTitlePlural();
  const { table } = useTranslations();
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
          actions={<TableTitleActions actions={actions} />}
          icon={icon}
        />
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
            hasCards && [styles.cards, cardsBelow[compactBelow]],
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
