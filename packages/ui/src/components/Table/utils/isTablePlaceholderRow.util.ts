import { TABLE_PLACEHOLDER_ROW } from '../Table.constants';

export const isTablePlaceholderRow = (row: object) =>
  Object.hasOwn(row, TABLE_PLACEHOLDER_ROW);
