import * as stylex from '@stylexjs/stylex';

import { RadioOptionGroup } from '#ui/components/RadioOptionGroup';
import { useGetTableHasExplicitRowHeight } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import {
  TABLE_DENSITY_LEVELS,
  TABLE_DENSITY_SCALE,
} from '#ui/components/Table/Table.constants';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type {
  DensityChoice,
  DensitySectionProps,
} from './DensitySection.types';

import { drawerFieldsetStyles } from '../../drawerFieldset.stylex';
import { DEFAULT_DENSITY_CHOICE } from './DensitySection.constants';
import { styles } from './DensitySection.stylex';

export const DensitySection = ({
  defaultLabel,
  describeHeight,
  isBusy = false,
  name,
  onChange,
  title,
  value,
}: DensitySectionProps) => {
  const labels = useLabels();
  const hasExplicitRowHeight = useGetTableHasExplicitRowHeight();
  const levelOptions = TABLE_DENSITY_LEVELS.map((level) => ({
    label: labels.densities[level],
    value: level,
    ...(describeHeight !== undefined &&
      !hasExplicitRowHeight && {
        description: describeHeight(TABLE_DENSITY_SCALE[level].rowHeight),
      }),
  }));

  const handleChange = (choice: DensityChoice) => {
    onChange(choice === DEFAULT_DENSITY_CHOICE ? undefined : choice);
  };

  return (
    <fieldset
      disabled={isBusy}
      {...stylex.props(
        drawerFieldsetStyles.container,
        drawerFieldsetStyles.fieldsetReset,
      )}
    >
      <legend {...stylex.props(styles.legend)}>{title}</legend>
      <RadioOptionGroup<DensityChoice>
        name={name}
        onChange={handleChange}
        options={[
          { label: defaultLabel, value: DEFAULT_DENSITY_CHOICE },
          ...levelOptions,
        ]}
        value={value ?? DEFAULT_DENSITY_CHOICE}
      />
    </fieldset>
  );
};
