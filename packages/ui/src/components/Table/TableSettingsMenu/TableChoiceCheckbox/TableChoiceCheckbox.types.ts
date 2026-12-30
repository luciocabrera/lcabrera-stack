import type { Ref } from 'react';

export type TableChoiceCheckboxProps = {
  readonly isChecked: boolean;
  readonly isDisabled: boolean;
  /** Keeps the room of `reason` without showing it, so the lines below stay where they are. */
  readonly isReasonHidden?: boolean;
  readonly label: string;
  readonly onChange: (isChecked: boolean) => void;
  /** A line under the label that says why it is switched off. */
  readonly reason?: string;
  readonly ref?: Ref<HTMLInputElement>;
};
