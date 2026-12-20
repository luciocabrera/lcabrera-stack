import {
  SidePanelSection,
  SidePanelSectionHeader,
  SidePanelSectionMain,
} from '#ui/components/SidePanel';
import {
  useGetTableIsGroupingEnabled,
  useGetTableIsGroupingLocked,
} from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { GeneralSettingsSectionProps } from './GeneralSettingsSection.types';

import { ColumnOrderSectionToolbar } from '../ColumnOrderSection/ColumnOrderSectionToolbar';
import { FiltersSectionToolbar } from '../FiltersSection/FiltersSectionToolbar';
import { GroupingSectionToolbar } from '../GroupingSection/GroupingSectionToolbar';
import { SortingSectionToolbar } from '../SortingSection/SortingSectionToolbar';
import { AllSettingsSection } from './AllSettingsSection/AllSettingsSection.component';

export const GeneralSettingsSection = ({
  isBusy = false,
  ...props
}: GeneralSettingsSectionProps) => {
  const translations = useTranslations();
  const isGroupingEnabled = useGetTableIsGroupingEnabled();
  const isGroupingLocked = useGetTableIsGroupingLocked();

  return (
    <SidePanelSectionMain {...props}>
      <SidePanelSection>
        <SidePanelSectionHeader title={translations.tableSettings.filtersTab} />
        <FiltersSectionToolbar isBusy={isBusy} />
      </SidePanelSection>

      <SidePanelSection>
        <SidePanelSectionHeader title={translations.tableSettings.sortingTab} />
        <SortingSectionToolbar isBusy={isBusy} />
      </SidePanelSection>

      <SidePanelSection>
        <SidePanelSectionHeader title={translations.tableSettings.columnsTab} />
        <ColumnOrderSectionToolbar isBusy={isBusy} />
      </SidePanelSection>

      {isGroupingEnabled && !isGroupingLocked && (
        <SidePanelSection>
          <SidePanelSectionHeader
            title={translations.tableSettings.groupingTab}
          />
          <GroupingSectionToolbar isBusy={isBusy} />
        </SidePanelSection>
      )}

      <AllSettingsSection isBusy={isBusy} />
    </SidePanelSectionMain>
  );
};
