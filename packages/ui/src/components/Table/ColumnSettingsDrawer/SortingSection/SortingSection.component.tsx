import * as stylex from '@stylexjs/stylex';

import { Button } from '#ui/components/Button';
import {
  SidePanelSection,
  SidePanelSectionHeader,
  SidePanelSectionMain,
} from '#ui/components/SidePanel';
import {
  deriveToggleCommandState,
  SORT_ASCENDING_COMMAND,
  SORT_DESCENDING_COMMAND,
} from '#ui/components/Table/commands';
import { useGetNormalizedColumn } from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { useGetTableColumnSelectedKey } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { resolveColumnCapabilities } from '#ui/components/Table/utils/resolveColumnCapabilities.util';
import { ICON_SIZE_MD } from '#ui/design-system/constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { SortingSectionProps } from './SortingSection.types';

import { useSetColumnSorting } from '../ColumnDrawerContext/actions';
import { useGetColumnSorting } from '../ColumnDrawerContext/selectors';
import { styles } from './SortingSection.stylex';
import { SortingSectionToolbar } from './SortingSectionToolbar';

export const SortingSection = ({ isBusy = false }: SortingSectionProps) => {
  const translations = useTranslations();
  const sortDirection = useGetColumnSorting();
  const setColumnSorting = useSetColumnSorting();
  const columnKey = useGetTableColumnSelectedKey();
  const column = useGetNormalizedColumn<Record<string, unknown>>(columnKey);
  const { isSortable } = resolveColumnCapabilities(column);

  const { icon: SortAscendingCommandIcon } = SORT_ASCENDING_COMMAND;
  const { icon: SortDescendingCommandIcon } = SORT_DESCENDING_COMMAND;
  const { isActive: isAscending, isEnabled: isAscendingEnabled } =
    deriveToggleCommandState({
      current: sortDirection,
      isDisabled: !isSortable,
      target: 'asc',
    });
  const { isActive: isDescending, isEnabled: isDescendingEnabled } =
    deriveToggleCommandState({
      current: sortDirection,
      isDisabled: !isSortable,
      target: 'desc',
    });

  const handleAsc = () => {
    setColumnSorting(isAscending ? undefined : 'asc');
  };

  const handleDesc = () => {
    setColumnSorting(isDescending ? undefined : 'desc');
  };

  return (
    <SidePanelSectionMain>
      <SidePanelSection>
        <SidePanelSectionHeader
          title={translations.columnSettings.sorting}
          toolbar={<SortingSectionToolbar isBusy={isBusy} variant='toolbar' />}
        />
        <div {...stylex.props(styles.list)}>
          <Button
            icon={<SortAscendingCommandIcon size={ICON_SIZE_MD} />}
            isBusy={isBusy}
            isDisabled={!isAscendingEnabled}
            onClick={handleAsc}
            size='sm'
            variant={isAscending ? 'primary' : 'outline'}
          >
            {translations.commands.sortAscending}
          </Button>
          <Button
            icon={<SortDescendingCommandIcon size={ICON_SIZE_MD} />}
            isBusy={isBusy}
            isDisabled={!isDescendingEnabled}
            onClick={handleDesc}
            size='sm'
            variant={isDescending ? 'primary' : 'outline'}
          >
            {translations.commands.sortDescending}
          </Button>
        </div>
      </SidePanelSection>
      <SortingSectionToolbar isBusy={isBusy} />
    </SidePanelSectionMain>
  );
};
