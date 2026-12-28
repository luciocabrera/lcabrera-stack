import { DAY_TEXT_TYPES } from '@lcabrera/server/db/db.constants';
import { getRowsCount } from '@lcabrera/server/db/get-rows-count.util';
import { selectRows } from '@lcabrera/server/db/select-rows.util';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { fetchCarSalesPage } from '@/services';

import {
  CAR_SALES_COLUMNS,
  CAR_SALES_SCHEMA,
  CAR_SALES_TABLE,
  MAX_CAR_SALES_SORT_RULES,
} from '../config';
import { readCarSalesPage, selectCarSalesPage } from './carSales.service';

vi.mock('@lcabrera/server/db/get-rows-count.util', () => ({
  getRowsCount: vi.fn(async () => 500_000),
}));
vi.mock('@lcabrera/server/db/select-rows.util', () => ({
  selectRows: vi.fn(async () => [
    {
      car_id: 1,
      date_of_ingress: '2020-01-01',
      date_of_sale: '2020-01-03',
      insurance_expiration_date: '2025-01-01',
      model: 'Model 2',
    },
  ]),
}));
vi.mock('@/services', () => ({
  fetchCarSalesPage: vi.fn(async () => ({
    data: [],
    hasMore: false,
    total: 0,
  })),
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('selectCarSalesPage', () => {
  it('reads the whole projection from public.car_sales, bounded by the window', async () => {
    await selectCarSalesPage({ limit: 25, offset: 50, sorting: [] });

    expect(selectRows).toHaveBeenCalledWith(
      expect.objectContaining({
        allowedColumns: CAR_SALES_COLUMNS,
        fields: CAR_SALES_COLUMNS,
        limit: 25,
        offset: 50,
        schema: CAR_SALES_SCHEMA,
        table: CAR_SALES_TABLE,
        types: DAY_TEXT_TYPES,
      }),
    );
  });

  it("orders by the request's sort when it has one", async () => {
    await selectCarSalesPage({
      limit: 10,
      offset: 0,
      sorting: [{ columnKey: 'model', direction: 'desc' }],
    });

    expect(vi.mocked(selectRows).mock.calls.at(0)?.at(0)?.sort).toStrictEqual([
      { column: 'model', direction: 'desc' },
    ]);
  });

  it('orders by the primary key when the request carries no sort', async () => {
    await selectCarSalesPage({ limit: 10, offset: 0, sorting: [] });

    expect(vi.mocked(selectRows).mock.calls.at(0)?.at(0)?.sort).toStrictEqual([
      { column: 'car_id', direction: 'asc' },
    ]);
  });

  it('bounds how many ORDER BY terms one read can carry', async () => {
    const overCap = Array.from(
      { length: MAX_CAR_SALES_SORT_RULES + 25 },
      () => ({ columnKey: 'car_id', direction: 'asc' as const }),
    );

    await selectCarSalesPage({ limit: 10, offset: 0, sorting: overCap });

    expect(vi.mocked(selectRows).mock.calls.at(0)?.at(0)?.sort).toHaveLength(
      MAX_CAR_SALES_SORT_RULES,
    );
  });

  it('leaves a sort within the bound untouched', async () => {
    await selectCarSalesPage({
      limit: 10,
      offset: 0,
      sorting: [
        { columnKey: 'model', direction: 'desc' },
        { columnKey: 'car_id', direction: 'asc' },
      ],
    });

    expect(vi.mocked(selectRows).mock.calls.at(0)?.at(0)?.sort).toStrictEqual([
      { column: 'model', direction: 'desc' },
      { column: 'car_id', direction: 'asc' },
    ]);
  });

  it('counts the primary key on every page, not only the first', async () => {
    await selectCarSalesPage({ limit: 10, offset: 4990, sorting: [] });

    expect(getRowsCount).toHaveBeenCalledWith(
      expect.objectContaining({ column: 'car_id', table: CAR_SALES_TABLE }),
    );
  });

  it('answers `{ data, hasMore, total }` with each date column as the text of its day', async () => {
    const page = await selectCarSalesPage({
      limit: 10,
      offset: 0,
      sorting: [],
    });

    expect(
      Object.keys(page).toSorted((a, b) => a.localeCompare(b)),
    ).toStrictEqual(['data', 'hasMore', 'total']);
    expect(page.total).toBe(500_000);
    expect(page.data.at(0)?.date_of_sale).toBe('2020-01-03');
  });

  it('reports the end of the set when the window reaches the total', async () => {
    vi.mocked(getRowsCount).mockResolvedValueOnce(1);

    const page = await selectCarSalesPage({
      limit: 10,
      offset: 0,
      sorting: [],
    });

    expect(page.hasMore).toBe(false);
  });

  it('reports more rows when the window ends short of the total', async () => {
    const page = await selectCarSalesPage({
      limit: 1,
      offset: 0,
      sorting: [],
    });

    expect(page.hasMore).toBe(true);
  });
});

describe('readCarSalesPage', () => {
  it('reads Postgres when no external API is configured', async () => {
    vi.stubEnv('VITE_API_URL', undefined);

    await readCarSalesPage({
      limit: 10,
      requestUrl: 'http://localhost:5173/car-sales',
      skip: 0,
      sorting: [{ columnKey: 'model', direction: 'desc' }],
    });

    expect(selectRows).toHaveBeenCalledTimes(1);
    expect(fetchCarSalesPage).not.toHaveBeenCalled();
  });

  it('drops a sort entry with no direction before it reaches the query', async () => {
    vi.stubEnv('VITE_API_URL', undefined);

    await readCarSalesPage({
      limit: 10,
      requestUrl: 'http://localhost:5173/car-sales',
      skip: 0,
      sorting: [
        { columnKey: 'model' },
        { columnKey: 'car_id', direction: 'asc' },
      ],
    });

    expect(vi.mocked(selectRows).mock.calls.at(0)?.at(0)?.sort).toStrictEqual([
      { column: 'car_id', direction: 'asc' },
    ]);
  });

  it('fetches the external API when VITE_API_URL is set, and never touches the pool', async () => {
    vi.stubEnv('VITE_API_URL', 'http://api.test/api');

    await readCarSalesPage({
      limit: 10,
      requestUrl: 'http://localhost:5173/car-sales',
      skip: 20,
      sorting: [],
    });

    expect(fetchCarSalesPage).toHaveBeenCalledWith({
      limit: 10,
      requestUrl: 'http://localhost:5173/car-sales',
      skip: 20,
      sorting: [],
    });
    expect(selectRows).not.toHaveBeenCalled();
  });
});
