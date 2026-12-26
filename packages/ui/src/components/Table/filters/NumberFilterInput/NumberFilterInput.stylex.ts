import * as stylex from '@stylexjs/stylex';

import { typography } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';
import { filterBaseStyles } from '#ui/design-system/tokens/filters.stylex';

const localStyles = stylex.create({
  error: {
    margin: 0,
    color: colors.errorCardText,
    fontSize: typography.fontSizeSm,
  },
  input: {
    flex: '1',
    minWidth: 0,
  },
  invalid: {
    borderColor: colors.errorCardText,
  },
});

export const styles = {
  container: filterBaseStyles.container,
  error: localStyles.error,
  input: [filterBaseStyles.input, localStyles.input],
  inputGroup: filterBaseStyles.inputGroup,
  invalid: localStyles.invalid,
  separator: filterBaseStyles.separator,
};
