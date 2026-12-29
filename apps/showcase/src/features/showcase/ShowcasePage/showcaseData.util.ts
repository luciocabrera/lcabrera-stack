import type { TableColumn } from '@lcabrera/ui/components/Table/Table.types';

import {
  getInitialColumnsState,
  getInitialMetaState,
} from '@lcabrera/ui/components/Table/contexts/TableConfig/utils';

import type {
  GenerateCellValueArgs,
  MockResponse,
  MockRow,
} from './ShowcasePage.types';

const mulberry32 = (seed: number) => {
  let value = seed;
  return () => {
    value = Math.trunc(value);
    value = Math.trunc(value + 0x6d_2b_79_f5);
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
};

const rng = mulberry32(123_456_789);

const COLUMN_TYPES = [
  'number',
  'string',
  'boolean',
  'date',
  'currency',
] as const;

const COLUMNS = Array.from({ length: 4 }, () => COLUMN_TYPES)
  .flat()
  .map((dataType, i) => ({
    dataType,
    key: `col${i + 1}`,
    label: `Column ${i + 1}`,
    minWidth: 120,
  })) satisfies TableColumn<MockRow>[];

const randomCurrency = () => (rng() * 10_000).toFixed(2);

const randomDate = () => {
  const start = Date.UTC(2010, 0, 1);
  const end = Date.UTC(2030, 0, 1);
  return new Date(start + rng() * (end - start));
};

const randomString = (length: number) => {
  const chars = 'abcdefghijklmnopqrstuvwxyz';
  return Array.from(
    { length },
    () => chars[Math.floor(rng() * chars.length)],
  ).join('');
};

const CELL_GENERATORS = {
  boolean: () => Boolean(Math.round(rng())),
  currency: () => `$${randomCurrency()}`,
  date: () => randomDate().toISOString().slice(0, 10),
  number: ({ colIdx, rowIdx }: GenerateCellValueArgs) => rowIdx * colIdx,
  string: () => randomString(8),
} as const;

const generateCellValue = (args: GenerateCellValueArgs) =>
  CELL_GENERATORS[args.dataType](args);

const tableData: MockRow[] = Array.from({ length: 10_000 }, (_, rowIdx) =>
  Object.fromEntries(
    COLUMNS.map((col, colIdx) => [
      col.key,
      generateCellValue({ colIdx, dataType: col.dataType, rowIdx }),
    ]),
  ),
);

export const FAKE_API_DELAY_MS = 2000;

const PERSISTENCE_KEY = 'app-showcase-table';

export const SHOWCASE_COLUMNS_STATE = getInitialColumnsState({
  columns: COLUMNS,
});

export const SHOWCASE_META_STATE = getInitialMetaState({
  persistenceKey: PERSISTENCE_KEY,
  title: {
    plural: 'Data Table',
    singular: 'Row',
  },
});

const fetchTableData = () =>
  new Promise<MockResponse>((resolve) => {
    setTimeout(() => {
      resolve({ data: tableData, total: tableData.length });
    }, FAKE_API_DELAY_MS);
  });

const tableDataPromiseCache: { current: Promise<MockResponse> | undefined } = {
  current: undefined,
};

export const getTableDataPromise = () => {
  tableDataPromiseCache.current ??= fetchTableData();
  return tableDataPromiseCache.current;
};

export const resetTableDataPromise = () => {
  tableDataPromiseCache.current = undefined;
};

export const STATIC_FRUITS = [
  'Apple',
  'Banana',
  'Cherry',
  'Date',
  'Elderberry',
  'Fig',
  'Grape',
  'Honeydew',
  'Kiwi',
  'Lemon',
  'Mango',
  'Nectarine',
  'Orange',
  'Papaya',
  'Quince',
  'Raspberry',
  'Strawberry',
  'Tangerine',
  'Watermelon',
] as const;

export const LARGE_DATASET = Array.from(
  { length: 5000 },
  (_, i) => `City_${String(i + 1).padStart(5, '0')}`,
);

export const FETCH_PAGE_SIZE = 50;
export const FETCH_DELAY_MS = 800;
