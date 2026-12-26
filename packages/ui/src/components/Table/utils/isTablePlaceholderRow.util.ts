export const TABLE_PLACEHOLDER_ROW = Symbol('tablePlaceholderRow');

export const isTablePlaceholderRow = (row: object) =>
  Reflect.get(row, TABLE_PLACEHOLDER_ROW) === true;
