import { use } from 'react';

import { SidePanelSectionHeader } from '#ui/components/SidePanel';
import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { ResetColumnWidthsButton } from '#ui/components/Table/ResetColumnWidthsButton/ResetColumnWidthsButton.component';
import { TableSortSignsSwitch } from '#ui/components/Table/TableSettingsMenu/TableSortSignsSwitch/TableSortSignsSwitch.component';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableChoicesSectionProps } from './TableChoicesSection.types';

import { useSetTableChoices } from '../../TableDrawerContext/actions';
import {
  useGetDraftSortSignsShown,
  useGetDraftView,
} from '../../TableDrawerContext/selectors';
import { QuickActionsSection } from './QuickActionsSection/QuickActionsSection.component';
import { TableViewSection } from './TableViewSection/TableViewSection.component';

export const TableChoicesSection = ({ isBusy }: TableChoicesSectionProps) => {
  const { tableSettings } = useTranslations();
  const { features, layout, sortSignKey, viewSwitchKey } = use(
    TablePresentationContext,
  );
  const hasOwnWidthsReset = Boolean(
    layout === 'static' &&
    features.resize &&
    !features.settings &&
    !features.columnMenu,
  );
  const areSortSignsShown = useGetDraftSortSignsShown();
  const view = useGetDraftView();
  const setChoices = useSetTableChoices();

  return (
    <>
      {viewSwitchKey !== undefined && <TableViewSection isBusy={isBusy} />}
      {sortSignKey !== undefined && (
        <>
          <SidePanelSectionHeader title={tableSettings.sortSigns} />
          <TableSortSignsSwitch
            areShown={areSortSignsShown}
            isDisabled={isBusy}
            onChange={(areShown) => {
              setChoices({ areSortSignsShown: areShown });
            }}
            view={view}
          />
        </>
      )}
      {hasOwnWidthsReset && <ResetColumnWidthsButton isDisabled={isBusy} />}
      <QuickActionsSection isBusy={isBusy} />
    </>
  );
};
