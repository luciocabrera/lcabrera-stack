import type { FormPreviewProps } from '../FormPreview.types';

export type FormPreviewDialogProps<
  TPage extends string,
  TLanguage extends string,
> = Omit<FormPreviewProps<TPage, TLanguage>, 'formData'> & {
  readonly formData: FormData;
};
