import * as stylex from '@stylexjs/stylex';

import { filterBaseStyles } from '#ui/design-system/tokens/filters.stylex';
import { touchText } from '#ui/design-system/tokens/touchText.stylex';

const localStyles = stylex.create({
  input: {
    flex: '1',
  },
  inputGroup: {
    flexWrap: {
      default: 'nowrap',
      [touchText.coarsePointer]: 'wrap',
    },
  },
});

export const styles = {
  container: filterBaseStyles.container,
  input: [filterBaseStyles.input, localStyles.input],
  inputGroup: [filterBaseStyles.inputGroup, localStyles.inputGroup],
  separator: filterBaseStyles.separator,
};
