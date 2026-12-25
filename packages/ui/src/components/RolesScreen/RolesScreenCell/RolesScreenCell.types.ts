export type RolesScreenCellProps = {
  readonly isDisabled: boolean;
  readonly isGranted: boolean;
  readonly label: string;
  /** Shown under the box, which it disables and describes. */
  readonly lock: string | undefined;
  readonly onToggle: () => void;
};
