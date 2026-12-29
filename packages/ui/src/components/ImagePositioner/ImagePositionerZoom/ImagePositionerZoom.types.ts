export type ImagePositionerZoomProps = {
  readonly isDisabled: boolean;
  readonly minSize: number;
  readonly onSizeChange: (size: number) => void;
  readonly size: number;
};
