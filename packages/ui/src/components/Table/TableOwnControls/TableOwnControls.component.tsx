/** The controls a table draws for itself. What a reader changes there is not an edit of a form around the table, so its `onChange` and `onInput` do not hear of it. */
import type { SyntheticEvent } from 'react';

import * as stylex from '@stylexjs/stylex';

import type { TableOwnControlsProps } from './TableOwnControls.types';

import { styles } from './TableOwnControls.stylex';

const keepFromForm = (event: SyntheticEvent) => {
  event.stopPropagation();
};

export const TableOwnControls = ({ children }: TableOwnControlsProps) => (
  <div
    onChange={keepFromForm}
    onInput={keepFromForm}
    {...stylex.props(styles.controls)}
  >
    {children}
  </div>
);
