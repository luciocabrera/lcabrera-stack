export type TableQuickDayProps = {
  readonly appliedDay: string;
  readonly day: string;
  readonly descriptionId: string | undefined;
  readonly isDisabled: boolean;
  readonly isHeld: boolean;
  readonly isInvalid: boolean;
  readonly label: string;
  readonly onSettle: () => void;
  readonly onTake: (input: HTMLInputElement) => void;
};
