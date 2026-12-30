export type TableSettingsDrawerFooterProps = {
  readonly isBusy?: boolean;
  /** Runs with an Accept that goes through, after the columns are saved. */
  readonly onAccept?: () => void;
};
