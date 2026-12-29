import type { TableColumnDataType } from '@lcabrera/ui/components/Table/Table.types';

export type GenerateCellValueArgs = {
  readonly colIdx: number;
  readonly dataType: TableColumnDataType;
  readonly rowIdx: number;
};

export type MockResponse = {
  readonly data: MockRow[];
  readonly total: number;
};

export type MockRow = Record<string, boolean | number | string>;
