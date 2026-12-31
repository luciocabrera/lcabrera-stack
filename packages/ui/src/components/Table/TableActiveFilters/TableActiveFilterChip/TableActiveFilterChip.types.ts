export type TableActiveFilterChipProps = {
  readonly isHidden?: boolean;
  readonly kind: 'filter' | 'sort';
  /** Absent for a filter the app requires. */
  readonly onRemove?: () => void;
  /** Defaults to "Remove" and the text. */
  readonly removeText?: string;
  /** Shows a round arrow instead of a cross. */
  readonly returnsToStart?: boolean;
  readonly text: string;
};
