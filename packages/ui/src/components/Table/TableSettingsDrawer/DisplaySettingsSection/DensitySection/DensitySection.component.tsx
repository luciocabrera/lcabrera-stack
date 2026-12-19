import * as stylex from '@stylexjs/stylex';

import { RadioOptionGroup } from '#ui/components/RadioOptionGroup';
import { useGetTableHasExplicitRowHeight } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { useTranslations } from '#ui/hooks/useTranslations.hook';
import { toDensityOptions } from '#ui/utils/toDensityOptions.util';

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
  const translations = useTranslations();
  const hasExplicitRowHeight = useGetTableHasExplicitRowHeight();
  const levelOptions = toDensityOptions({
    describeHeight: hasExplicitRowHeight ? undefined : describeHeight,
    translations: translations.densities,
  });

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
