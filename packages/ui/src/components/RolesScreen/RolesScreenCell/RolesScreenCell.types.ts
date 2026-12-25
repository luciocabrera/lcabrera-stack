export type RolesScreenCellProps = {
  readonly isDisabled: boolean;
  readonly isGranted: boolean;
  readonly label: string;
  readonly lock: string | undefined;
  readonly onToggle: () => void;
};
