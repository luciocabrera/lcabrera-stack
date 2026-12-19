import * as stylex from '@stylexjs/stylex';

import { RadioOptionGroup } from '#ui/components/RadioOptionGroup';
import { SidePanelSectionHeader } from '#ui/components/SidePanel';
import { TABLE_TOTALS_PLACEMENTS } from '#ui/components/Table/Table.constants';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { TotalsPlacementSectionProps } from './TotalsPlacementSection.types';

import { useSetTotalsPlacement } from '../../../TableDrawerContext/actions';
import {
  useGetGroupingMode,
  useGetTotalsPlacement,
} from '../../../TableDrawerContext/selectors';
import { styles } from './TotalsPlacementSection.stylex';

export const TotalsPlacementSection = ({
  isBusy = false,
}: TotalsPlacementSectionProps) => {
  const labels = useLabels();
  const mode = useGetGroupingMode();
  const totalsPlacement = useGetTotalsPlacement();
  const setTotalsPlacement = useSetTotalsPlacement();

  if (mode !== 'rollup') return;

  const options = TABLE_TOTALS_PLACEMENTS.map((value) => ({
    label: labels.totalsPlacements[value],
    value,
  }));

  return (
    <fieldset
      disabled={isBusy}
      {...stylex.props(styles.container, styles.fieldsetReset)}
      data-testid='totals-placement-section'
    >
      <legend {...stylex.props(accessibility.visuallyHidden)}>
        {labels.grouping.totalsPlacement}
      </legend>
      <SidePanelSectionHeader title={labels.grouping.totalsPlacement} />
      <RadioOptionGroup
        name='table-totals-placement'
        onChange={setTotalsPlacement}
        options={options}
        value={totalsPlacement}
      />
    </fieldset>
  );
};
