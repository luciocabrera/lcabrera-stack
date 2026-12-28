import * as stylex from '@stylexjs/stylex';

import { ProvideStoreContext } from '#ui/hooks/utils/provideStoreContext.util';

import type { TableGridContentProps } from './TableGrid.types';

import { TableCellRenderingProvider, TableDataProvider } from '../contexts';
import { useGlobalTableDensityDefaults } from '../contexts/TableConfig/meta/useGlobalTableDensityDefaults.hook';
import { TableDensityContext } from '../contexts/TableConfig/TableDensityContext.context';
import { TableLinesFooterContext } from '../contexts/TableConfig/TableLinesFooterContext.context';
import { TableOwnStackContext } from '../contexts/TableConfig/TableOwnStackContext.context';
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { styles } from '../Table.stylex';
import { TableContent } from '../TableContent';
import { TableStaticContent } from '../TableStaticContent/TableStaticContent.component';
import { resolveTablePresentation } from '../utils/resolveTablePresentation.util';
import { splitTableProps } from '../utils/splitTableProps.util';

export const TableGridContent = <
  TData extends Record<string, unknown>,
  TResponse,
>({
  dataState,
  ...props
}: TableGridContentProps<TData, TResponse>) => {
  const { own, tableProps } = splitTableProps(props);
  const {
    actions,
    cellPalette,
    cellRenderers,
    compactBelow,
    compactLayout,
    customStylex,
    dataSelector,
    dataTotalSelector,
    density,
    features,
    footer,
    hasColumnLines,
    headerDensity,
    icon,
    isStriped,
    layout,
    onLoadMore,
    renderLinesFooter,
    shouldFillHeight,
    sortMode,
    titleDensity,
    titleLevel,
    verticalAlign,
    viewMode,
    viewSwitchKey,
  } = own;
  const globalDensity = useGlobalTableDensityDefaults();
  const presentation = resolveTablePresentation({
    compactBelow,
    compactLayout,
    features,
    hasColumnLines,
    isStriped,
    layout,
    sortMode,
    titleLevel,
    verticalAlign,
    viewMode,
    viewSwitchKey,
  });
  const isStatic = presentation.layout === 'static';
  const { isFlexWrapperEnabled = !isStatic } = own;
  const contentProps = {
    actions,
    customStylex,
    footer,
    icon,
    tableProps,
  };
  const tableContent = (
    <TableOwnStackContext value={false}>
      <TableCellRenderingProvider
        cellPalettes={[cellPalette]}
        cellRenderers={cellRenderers}
      >
        <TableDataProvider<TData> dataState={dataState}>
          <TableDensityContext
            value={{
              density: density ?? globalDensity.density,
              headerDensity: headerDensity ?? globalDensity.headerDensity,
              titleDensity: titleDensity ?? globalDensity.titleDensity,
            }}
          >
            <TablePresentationContext value={presentation}>
              {isStatic ? (
                <ProvideStoreContext
                  context={TableLinesFooterContext}
                  value={renderLinesFooter}
                >
                  <TableStaticContent<TData, TResponse>
                    {...contentProps}
                    shouldFillHeight={shouldFillHeight}
                  />
                </ProvideStoreContext>
              ) : (
                <TableContent
                  {...contentProps}
                  dataSelector={dataSelector}
                  dataTotalSelector={dataTotalSelector}
                  onLoadMore={onLoadMore}
                />
              )}
            </TablePresentationContext>
          </TableDensityContext>
        </TableDataProvider>
      </TableCellRenderingProvider>
    </TableOwnStackContext>
  );

  return isFlexWrapperEnabled ? (
    <div {...stylex.props(styles.wrapper)}>{tableContent}</div>
  ) : (
    tableContent
  );
};
