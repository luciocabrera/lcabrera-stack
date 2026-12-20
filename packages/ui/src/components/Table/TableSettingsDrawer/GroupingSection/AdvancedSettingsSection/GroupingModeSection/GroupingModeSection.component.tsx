import * as stylex from '@stylexjs/stylex';

import { RadioOptionGroup } from '#ui/components/RadioOptionGroup';
import { SidePanelSectionHeader } from '#ui/components/SidePanel';
import { useGetTableIsGroupingLocked } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { TABLE_GROUPING_MODES } from '#ui/components/Table/Table.constants';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { GroupingModeSectionProps } from './GroupingModeSection.types';

import { useSetGroupingMode } from '../../../TableDrawerContext/actions';
import { useGetGroupingMode } from '../../../TableDrawerContext/selectors';
import { styles } from './GroupingModeSection.stylex';

export const GroupingModeSection = ({
  isBusy = false,
}: GroupingModeSectionProps) => {
  const translations = useTranslations();
  const mode = useGetGroupingMode();
  const isGroupingLocked = useGetTableIsGroupingLocked();
  const setGroupingMode = useSetGroupingMode();

  if (isGroupingLocked) return;

  const options = TABLE_GROUPING_MODES.map((value) => ({
    label: translations.groupingModes[value],
    value,
  }));

  return (
    <fieldset
      disabled={isBusy}
      {...stylex.props(styles.container, styles.fieldsetReset)}
      data-testid='grouping-mode-section'
    >
      <legend {...stylex.props(accessibility.visuallyHidden)}>
        {translations.grouping.totals}
      </legend>
      <SidePanelSectionHeader title={translations.grouping.totals} />
      <RadioOptionGroup
        name='table-grouping-mode'
        onChange={setGroupingMode}
        options={options}
        value={mode}
      />
    </fieldset>
  );
};
