export type TableChoiceCheckboxProps = {
  readonly isChecked: boolean;
  readonly isDisabled?: boolean;
  readonly label: string;
  readonly onChange: (isChecked: boolean) => void;
  /** A line under the label that says why it is switched off. */
  readonly reason?: string;
};
