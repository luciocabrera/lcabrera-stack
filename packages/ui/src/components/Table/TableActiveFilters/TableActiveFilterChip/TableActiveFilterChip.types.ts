export type TableActiveFilterChipProps = {
  readonly isHidden?: boolean;
  readonly kind: 'filter' | 'sort';
  /** Absent for a filter the app requires. */
  readonly onRemove?: () => void;
  readonly text: string;
};
