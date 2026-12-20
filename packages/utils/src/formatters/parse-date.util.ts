const toDate = (value: unknown) => {
  if (value instanceof Date) return value;

  return typeof value === 'string' || typeof value === 'number'
    ? new Date(value)
    : undefined;
};

export const parseDate = (value: unknown) => {
  const date = toDate(value);

  return date && !Number.isNaN(date.getTime()) ? date : undefined;
};
