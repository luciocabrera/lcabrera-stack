import { getFieldPartIds } from '#ui/components/Form/FormFieldChrome/utils/getFieldPartIds.util';

export const findFieldControl = (fieldId: string) => {
  const control = document.getElementById(fieldId);

  if (control) return control;

  const labelId = CSS.escape(getFieldPartIds(fieldId).labelId);
  const radios = `[role="radiogroup"][aria-labelledby="${labelId}"] input`;

  return (
    document.querySelector<HTMLElement>(`${radios}:checked`) ??
    document.querySelector<HTMLElement>(radios)
  );
};
