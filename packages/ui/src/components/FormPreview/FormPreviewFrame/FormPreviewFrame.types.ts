import type { toPreviewFields } from '../utils/toPreviewFields.util';

export type FormPreviewFrameProps = {
  readonly action: string;
  readonly fields: ReturnType<typeof toPreviewFields>;
  readonly name: string;
  readonly title: string;
  readonly width: number | undefined;
};
