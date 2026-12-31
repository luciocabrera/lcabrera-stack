import * as stylex from '@stylexjs/stylex';
import { use } from 'react';

import { GlobalSettingsContext } from '#ui/contexts/GlobalSettingsContext/GlobalSettingsContext.context';
import { TableDefaultsContext } from '#ui/contexts/TableDefaultsContext/TableDefaultsContext.context';
import { ProvideStoreContext } from '#ui/hooks/utils/provideStoreContext.util';

import type { TableGridContentProps } from './TableGrid.types';

import { TableCellRenderingProvider, TableDataProvider } from '../contexts';
import { useGetTablePersistenceKey } from '../contexts/TableConfig/meta/selectors';
import { useGlobalTableDisplay } from '../contexts/TableConfig/meta/useGlobalTableDisplay.hook';
import { TableCardFieldsContext } from '../contexts/TableConfig/TableCardFieldsContext.context';
import { TableDensityContext } from '../contexts/TableConfig/TableDensityContext.context';
import { TableLinesFooterContext } from '../contexts/TableConfig/TableLinesFooterContext.context';
import { TableOwnStackContext } from '../contexts/TableConfig/TableOwnStackContext.context';
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { styles } from '../Table.stylex';
import { TableContent } from '../TableContent';
import { TableStaticContent } from '../TableStaticContent/TableStaticContent.component';
import { isTableQuickActions } from '../utils/isTableQuickActions.util';
import { isTableQuickFilterKeys } from '../utils/isTableQuickFilterKeys.util';
import { readSavedTableChoice } from '../utils/readSavedTableChoice.util';
import { resolveTableChoicesKey } from '../utils/resolveTableChoicesKey.util';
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
    activeFilterChips,
    canChooseQuickFilters,
    cardFields,
    cellPalette,
    cellRenderers,
    compactBelow,
    compactLayout,
    customStylex,
    dataSelector,
    dataTotalSelector,
    density,
    emptyNotice,
    emptySearch,
    features,
    footer,
    hasColumnLines,
    headerDensity,
    icon,
    isStriped,
    layout,
    onLoadMore,
    quickActions,
    quickFilters,
    renderLinesFooter,
    shouldFillHeight,
    sortMode,
    titleDensity,
    titleLevel,
    verticalAlign,
    viewMode,
    viewSwitchKey,
  } = own;
  const globalDisplay = useGlobalTableDisplay();
  const appDefaults = use(TableDefaultsContext);
  const canSaveChoices = use(GlobalSettingsContext) !== undefined;
  const persistenceKey = useGetTablePersistenceKey();
  const choicesKey = resolveTableChoicesKey({
    canSaveChoices,
    persistenceKey,
    viewSwitchKey,
  });
  const savedActions = readSavedTableChoice({
    choices: globalDisplay.quickActions,
    choicesKey,
  });
  const savedFilters = readSavedTableChoice({
    choices: globalDisplay.quickFilters,
    choicesKey,
  });
  const presentation = resolveTablePresentation({
    activeFilterChips,
    compactBelow,
    compactLayout,
    emptyNotice,
    emptySearch,
    features,
    hasColumnLines,
    isStriped,
    layout,
    quickActions: {
      defaults: quickActions ?? appDefaults.quickActions,
      key: choicesKey,
      saved: isTableQuickActions(savedActions) ? savedActions : undefined,
    },
    quickFilterChoice: {
      canChoose: canChooseQuickFilters ?? appDefaults.canChooseQuickFilters,
      key: choicesKey,
      saved: isTableQuickFilterKeys(savedFilters) ? savedFilters : undefined,
    },
    quickFilters,
    sortMode,
    sortSign: {
      isHidden:
        choicesKey !== undefined &&
        globalDisplay.sortSigns?.[choicesKey] === 'hidden',
      key: choicesKey,
    },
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
    dataSelector,
    dataTotalSelector,
    footer,
    icon,
    onLoadMore,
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
              density: density ?? globalDisplay.density,
              headerDensity: headerDensity ?? globalDisplay.headerDensity,
              titleDensity: titleDensity ?? globalDisplay.titleDensity,
            }}
          >
            <TablePresentationContext value={presentation}>
              {isStatic ? (
                <ProvideStoreContext
                  context={TableLinesFooterContext}
                  value={renderLinesFooter}
                >
                  <ProvideStoreContext
                    context={TableCardFieldsContext}
                    value={cardFields}
                  >
                    <TableStaticContent<TData, TResponse>
                      {...contentProps}
                      shouldFillHeight={shouldFillHeight}
                    />
                  </ProvideStoreContext>
                </ProvideStoreContext>
              ) : (
                <TableContent<TData, TResponse> {...contentProps} />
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
