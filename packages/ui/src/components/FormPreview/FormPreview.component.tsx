import type { FormPreviewProps } from './FormPreview.types';

import { FormPreviewDialog } from './FormPreviewDialog/FormPreviewDialog.component';

export const FormPreview = <
  TPage extends string = string,
  TLanguage extends string = string,
>({
  formData,
  ...props
}: FormPreviewProps<TPage, TLanguage>) => {
  if (formData === undefined) return;

  return <FormPreviewDialog {...props} formData={formData} />;
};
