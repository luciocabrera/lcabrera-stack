export const parseDate = (value: unknown) => {
  if (typeof value !== 'string' && typeof value !== 'number') {
    return value instanceof Date && !Number.isNaN(value.getTime())
      ? value
      : undefined;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? undefined : date;
};
