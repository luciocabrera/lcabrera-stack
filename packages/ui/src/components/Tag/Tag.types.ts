import type { StyleXStyles } from '@stylexjs/stylex';

export type TagProps = {
  readonly customStylex?: StyleXStyles;
  /** Mutes the text and leaves the remove button out. */
  readonly isDisabled?: boolean;
  readonly label: string;
  /** Id of the text alone, for an `aria-describedby` that leaves the remove button out. */
  readonly labelId?: string;
  readonly onRemove?: () => void;
};
