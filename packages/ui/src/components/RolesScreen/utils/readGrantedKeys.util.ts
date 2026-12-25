export const readGrantedKeys = (value: unknown) =>
  Array.isArray(value)
    ? value.filter((key): key is string => typeof key === 'string')
    : [];
