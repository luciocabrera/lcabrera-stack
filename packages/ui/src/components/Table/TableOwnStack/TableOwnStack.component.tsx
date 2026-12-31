import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableOwnStackProps } from './TableOwnStack.types';

import { TableConfigProvider } from '../contexts/TableConfig';
import { TableOwnStackContext } from '../contexts/TableConfig/TableOwnStackContext.context';
import { TablePersistenceContext } from '../contexts/TableConfig/TablePersistenceContext.context';
import { TableFocusProvider } from '../contexts/TableFocus';
import { toOwnStackMetaState } from '../utils/toOwnStackMetaState.util';
import { TableOwnStackChromeProviders } from './TableOwnStackChromeProviders.component';

export const TableOwnStack = <TData extends Record<string, unknown>>({
  children,
  columns,
  hasChrome,
  initialSorting,
  layout,
  sortMode,
  title,
}: TableOwnStackProps<TData>) => {
  const translations = useTranslations();
  const marked = <TableOwnStackContext value>{children}</TableOwnStackContext>;

  return (
    <TablePersistenceContext value={undefined}>
      <TableConfigProvider<TData>
        columnsState={{ columns: [...columns] }}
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
};
