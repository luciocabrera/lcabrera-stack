import type { StyleXStyles } from '@stylexjs/stylex';

export type ResetColumnWidthsButtonProps = {
  readonly customStylex?: StyleXStyles;
  readonly isDisabled?: boolean;
  readonly onReset?: () => void;
};
