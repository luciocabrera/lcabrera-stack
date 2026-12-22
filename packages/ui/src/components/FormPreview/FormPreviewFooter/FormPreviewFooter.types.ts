import type { FormPreviewSaveChoice } from '../FormPreview.types';

export type FormPreviewFooterProps = {
  readonly action: string | undefined;
  readonly formData: FormData;
  readonly keepEditingLabel: string;
  readonly onClose: () => void;
  readonly saveChoices: readonly FormPreviewSaveChoice[];
  readonly shouldCloseOnSave: boolean;
};
