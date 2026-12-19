import * as stylex from '@stylexjs/stylex';

import type { TabItem } from '#ui/components/Tabs';

import { SidePanelSectionMain } from '#ui/components/SidePanel';
import { useGetTableIsGroupingLocked } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { Tabs } from '#ui/components/Tabs';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { GroupingSectionProps } from './GroupingSection.types';

import {
  AdvancedSettingsSection,
  useHasAdvancedSettings,
} from './AdvancedSettingsSection';
import { AggregatesSubsection } from './AggregatesSubsection';
import { GROUPING_SUBTAB_KEYS } from './GroupingSection.constants';
import { styles } from './GroupingSection.stylex';
import { GroupingSectionToolbar } from './GroupingSectionToolbar';
import { GroupKeysSubsection } from './GroupKeysSubsection';

export const GroupingSection = ({ isBusy = false }: GroupingSectionProps) => {
  const labels = useLabels();
  const hasAdvancedSettings = useHasAdvancedSettings();
  const isGroupingLocked = useGetTableIsGroupingLocked();

  const advancedTabs: TabItem[] = hasAdvancedSettings
    ? [
        {
          children: <AdvancedSettingsSection isBusy={isBusy} />,
          hasPadding: false,
          header: labels.grouping.advancedTab,
          key: GROUPING_SUBTAB_KEYS.advanced,
        },
      ]
    : [];

  const tabs: TabItem[] = [
    {
      children: <GroupKeysSubsection isBusy={isBusy} />,
      hasPadding: false,
      header: labels.grouping.keysTab,
      key: GROUPING_SUBTAB_KEYS.keys,
    },
    {
      children: <AggregatesSubsection isBusy={isBusy} />,
      hasPadding: false,
      header: labels.grouping.aggregatesTab,
      key: GROUPING_SUBTAB_KEYS.aggregates,
    },
    ...advancedTabs,
  ];

  return (
    <SidePanelSectionMain>
      <Tabs
        defaultSelectedTab={GROUPING_SUBTAB_KEYS.keys}
        isBusy={isBusy}
        label={labels.grouping.tabs}
        tabs={tabs}
      />
      {!isGroupingLocked && (
        <div {...stylex.props(styles.footer)}>
          <GroupingSectionToolbar isBusy={isBusy} />
        </div>
      )}
    </SidePanelSectionMain>
  );
};
