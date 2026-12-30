import * as stylex from '@stylexjs/stylex';

import type { DraggableItem } from '#ui/components/DraggableList';

import { DraggableList } from '#ui/components/DraggableList';
import { SectionCard } from '#ui/components/SectionCard';
import { resolveSettingsTabOrder } from '#ui/components/Table/utils/resolveSettingsTabOrder.util';
import { toSettingsTabRoleLabels } from '#ui/components/Table/utils/toSettingsTabRoleLabels.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { styles } from '../Settings.stylex';
import { useSetSettingsDraftField } from '../SettingsDraftContext/actions';
import { useGetSettingsDraft } from '../SettingsDraftContext/selectors';

export const TablePanelSettingsTab = () => {
  const { settingsPage, tableSettings } = useTranslations();
  const tabLabels = toSettingsTabRoleLabels(tableSettings);
  const draft = useGetSettingsDraft();
  const setSettingsDraftField = useSetSettingsDraftField();

  const handleOrderChange = (reorderedItems: DraggableItem[]) => {
    setSettingsDraftField({
      key: 'settingsTabOrder',
      value: resolveSettingsTabOrder(reorderedItems.map((item) => item.id)),
    });
  };

  const items: DraggableItem[] = draft.settingsTabOrder.map((role) => ({
    content: tabLabels[role],
    id: role,
    label: tabLabels[role],
  }));

  return (
    <div {...stylex.props(styles.tabSections)}>
      <SectionCard
        description={settingsPage.tabOrderHint}
        title={settingsPage.tabOrder}
      >
        <DraggableList items={items} onOrderChange={handleOrderChange} />
      </SectionCard>
    </div>
  );
};
