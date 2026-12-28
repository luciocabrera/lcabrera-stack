import * as stylex from '@stylexjs/stylex';

import { styles } from '#ui/components/Form/fields/ColorField/ColorField.stylex';
import { toColorInputValue } from '#ui/components/Form/fields/ColorField/utils/toColorInputValue.util';
import { useIsHydrated } from '#ui/hooks/useIsHydrated.hook';

import type { ColorChooserProps } from './ColorChooser.types';

export const ColorChooser = ({ label, onChange, value }: ColorChooserProps) => {
  const isHydrated = useIsHydrated();

  return (
    <label {...stylex.props(styles.chooser)}>
      <input
        disabled={!isHydrated}
        onChange={({ target }) => {
          onChange(target.value);
        }}
        type='color'
        value={toColorInputValue(value)}
        {...stylex.props(styles.chooserInput)}
      />
      {label}
    </label>
  );
};
