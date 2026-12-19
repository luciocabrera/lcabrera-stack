import {
  SidePanelSection,
  SidePanelSectionHeader,
  SidePanelSectionMain,
} from '#ui/components/SidePanel';
import {
  useGetTableIsGroupingEnabled,
  useGetTableIsGroupingLocked,
} from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { useLabels } from '#ui/hooks/useLabels.hook';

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
  const labels = useLabels();
  const isGroupingEnabled = useGetTableIsGroupingEnabled();
  const isGroupingLocked = useGetTableIsGroupingLocked();

  return (
    <SidePanelSectionMain {...props}>
      <SidePanelSection>
        <SidePanelSectionHeader title={labels.tableSettings.filtersTab} />
        <FiltersSectionToolbar isBusy={isBusy} />
      </SidePanelSection>

      <SidePanelSection>
        <SidePanelSectionHeader title={labels.tableSettings.sortingTab} />
        <SortingSectionToolbar isBusy={isBusy} />
      </SidePanelSection>

      <SidePanelSection>
        <SidePanelSectionHeader title={labels.tableSettings.columnsTab} />
        <ColumnOrderSectionToolbar isBusy={isBusy} />
      </SidePanelSection>

      {isGroupingEnabled && !isGroupingLocked && (
        <SidePanelSection>
          <SidePanelSectionHeader title={labels.tableSettings.groupingTab} />
          <GroupingSectionToolbar isBusy={isBusy} />
        </SidePanelSection>
      )}

      <AllSettingsSection isBusy={isBusy} />
    </SidePanelSectionMain>
  );
};
