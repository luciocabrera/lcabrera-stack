export const getFieldPartIds = (fieldId: string) => ({
  descriptionId: `${fieldId}-description`,
  errorId: `${fieldId}-error`,
  labelId: `${fieldId}-label`,
});
