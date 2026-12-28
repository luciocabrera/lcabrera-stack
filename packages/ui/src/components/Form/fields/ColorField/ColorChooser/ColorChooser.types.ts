export type ColorChooserProps = {
  readonly isDisabled: boolean;
  readonly label: string;
  readonly onChange: (color: string) => void;
  readonly value: string;
};
