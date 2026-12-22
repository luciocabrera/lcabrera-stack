import * as stylex from '@stylexjs/stylex';

import { formatNewTabHint } from '#ui/components/NewTabLink/utils';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';

import type { NewTabHintProps } from './NewTabHint.types';

export const NewTabHint = ({ hint }: NewTabHintProps) => (
  <span {...stylex.props(accessibility.visuallyHidden)}>
    {formatNewTabHint(hint)}
  </span>
);
