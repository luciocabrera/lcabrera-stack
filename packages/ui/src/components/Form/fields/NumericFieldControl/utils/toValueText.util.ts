export const toValueText = (value: unknown) => {
  if (typeof value === 'number') return String(value);

  return typeof value === 'string' ? value : '';
};
