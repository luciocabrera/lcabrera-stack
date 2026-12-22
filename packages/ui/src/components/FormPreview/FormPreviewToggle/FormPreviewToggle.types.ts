import type { FormPreviewOption } from '../FormPreview.types';

export type FormPreviewToggleProps<TValue extends string> = {
  readonly label: string;
  readonly onChange: (value: TValue) => void;
  readonly options: readonly FormPreviewOption<TValue>[];
  readonly value: TValue;
};
