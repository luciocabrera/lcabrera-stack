import { use } from 'react';

import { GlobalSettingsContext } from '#ui/contexts/GlobalSettingsContext/GlobalSettingsContext.context';
import { useTranslations } from '#ui/hooks/useTranslations.hook';
import { readTableWidths } from '#ui/utils/tableWidths/readTableWidths.util';

import type { ColumnSizingState } from '../Table.types';
import type { TableOwnStackProps } from './TableOwnStack.types';

import { TableConfigProvider } from '../contexts/TableConfig';
import { TableOwnStackContext } from '../contexts/TableConfig/TableOwnStackContext.context';
import { TablePersistenceContext } from '../contexts/TableConfig/TablePersistenceContext.context';
import { TableWidthsSaveContext } from '../contexts/TableConfig/TableWidthsSaveContext.context';
import { TableFocusProvider } from '../contexts/TableFocus';
import { ACTIONS_COLUMN_KEY } from '../Table.constants';
import { toOwnStackMetaState } from '../utils/toOwnStackMetaState.util';
import { TableOwnStackChromeProviders } from './TableOwnStackChromeProviders.component';
import { TableWidthsSaveProvider } from './TableWidthsSaveProvider.component';

export const TableOwnStack = <TData extends Record<string, unknown>>({
  children,
  columns,
  columnWidthsKey,
  hasChrome,
  initialSorting,
  layout,
  sortMode,
  title,
}: TableOwnStackProps<TData>) => {
  const translations = useTranslations();
  const settings = use(GlobalSettingsContext);
  const initialColumnSizing =
    columnWidthsKey === undefined || settings === undefined
      ? undefined
      : (readTableWidths({
          columnKeys: [...columns.map(({ key }) => key), ACTIONS_COLUMN_KEY],
          saved: settings.settingsStore.get().tableWidths,
          tableKey: columnWidthsKey,
        }) as ColumnSizingState<TData>);
  const marked = <TableOwnStackContext value>{children}</TableOwnStackContext>;

  const stack = (
    <TablePersistenceContext value={undefined}>
      <TableConfigProvider<TData>
        columnsState={{ columns: [...columns] }}
        initialColumnSizing={initialColumnSizing}
        initialSorting={initialSorting}
        layout={layout}
        metaState={toOwnStackMetaState({
          singular: translations.table.row,
          title,
        })}
        sortMode={sortMode}
      >
        <TableFocusProvider>
          {hasChrome ? (
            <TableOwnStackChromeProviders<TData> columns={columns}>
              {marked}
            </TableOwnStackChromeProviders>
          ) : (
            marked
          )}
        </TableFocusProvider>
      </TableConfigProvider>
    </TablePersistenceContext>
  );

  return initialColumnSizing === undefined || columnWidthsKey === undefined ? (
    <TableWidthsSaveContext value={undefined}>{stack}</TableWidthsSaveContext>
  ) : (
    <TableWidthsSaveProvider tableKey={columnWidthsKey}>
      {stack}
    </TableWidthsSaveProvider>
  );
};
