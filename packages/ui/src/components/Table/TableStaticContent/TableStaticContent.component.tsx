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
import { useTableHeaderHeight } from '../hooks/useTableHeaderHeight.hook';
import { TableBase } from '../TableBase';
import { TableTitleActions } from '../TableContent/TableTitleActions/TableTitleActions.component';
import { TableDrawersSection } from '../TableDrawersSection';
import { TableHeader } from '../TableHeader';
import { TableStaticBody } from '../TableStaticBody/TableStaticBody.component';
import { TableTitle } from '../TableTitle';
import { getScrollRegionProps } from './getScrollRegionProps.util';
import { tableStaticContentStyles as styles } from './TableStaticContent.stylex';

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
  const isRounded = useGetTableIsRounded();
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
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
            shouldFillHeight && styles.containerFill(headerHeight),
          )}
        >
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
