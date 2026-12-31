import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableTitleActionsProps } from './TableTitleActions.types';

import {
  useGetTableCrud,
  useGetTableTitleSingular,
} from '../../contexts/TableConfig/meta/selectors';
import {
  useGetTableIsLoading,
  useGetTableIsLoadingMore,
} from '../../contexts/TableData/data/selectors';
import { TableCreateLink } from '../../TableCreateLink';
import { TableSettingsMenu } from '../../TableSettingsMenu/TableSettingsMenu.component';

export const TableTitleActions = ({ actions }: TableTitleActionsProps) => {
  const translations = useTranslations();
  const crud = useGetTableCrud();
  const isLoading = useGetTableIsLoading();
  const isLoadingMore = useGetTableIsLoadingMore();
  const titleSingular = useGetTableTitleSingular();

  const isBusy = isLoading || isLoadingMore;
  const resolvedTitleSingular = titleSingular ?? translations.table.record;

  return (
    <>
      {actions}
      {Boolean(crud?.create) && (
        <TableCreateLink
          isBusy={isBusy}
          isNested={crud?.isNested}
          title={resolvedTitleSingular}
          to='new'
        />
      )}
      <TableSettingsMenu />
    </>
  );
};
