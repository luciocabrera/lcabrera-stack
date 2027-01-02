export const isTableQuickFilterKeys = (
  value: unknown,
): value is readonly string[] =>
  Array.isArray(value) &&
  value.every((columnKey) => typeof columnKey === 'string');
