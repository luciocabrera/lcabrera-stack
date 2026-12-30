export type SwitchListItemProps = {
  readonly isBusy: boolean;
  /** Shows the lock and disables every switch. */
  readonly isLocked: boolean;
  readonly label: string;
  readonly switches: readonly SwitchListItemSwitch[];
};

export type SwitchListItemSwitch = {
  readonly isChecked: boolean;
  readonly label: string;
  readonly onChange: (isChecked: boolean) => void;
};
