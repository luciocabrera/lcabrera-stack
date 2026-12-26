import { TABLE_PLACEHOLDER_ROW } from '../Table.constants';

export const isTablePlaceholderRow = (row: object) =>
  Reflect.get(row, TABLE_PLACEHOLDER_ROW) === true;
