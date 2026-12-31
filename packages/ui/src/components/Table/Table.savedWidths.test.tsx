// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  screen,
  within,
} from '@testing-library/react';
import {
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { TableColumn } from '#ui/components/Table/Table.types';
import type { SavedTableWidths } from '#ui/types/globalSettings.types';

import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';
import { INITIAL_GLOBAL_SETTINGS } from '#ui/contexts/GlobalSettingsContext/GlobalSettingsContext.constants';
import { parseTableWidths } from '#ui/utils/tableWidths/parseTableWidths.util';
import { readTableWidths } from '#ui/utils/tableWidths/readTableWidths.util';
import { withTableWidths } from '#ui/utils/tableWidths/withTableWidths.util';
import { renderGroupedTableRoute } from '#ui/utils/tests/renderGroupedTableRoute.util';
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';

const { persistCookie } = vi.hoisted(() => ({ persistCookie: vi.fn() }));

vi.mock('#ui/hooks/usePersistCookieAction.hook', () => ({
  usePersistCookieAction: () => persistCookie,
}));

import { TableWidthsSaveContext } from './contexts/TableConfig/TableWidthsSaveContext.context';
import { Table } from './Table.component';

type Parcel = { readonly city: string; readonly weight: number };

type RenderArgs = {
  readonly columnWidthsKey?: string;
  readonly features?: { readonly columnMenu?: boolean };
  readonly tableWidths?: SavedTableWidths;
};

const COLUMNS: readonly TableColumn<Parcel>[] = [
  { key: 'city', label: 'City' },
  { key: 'weight', label: 'Weight' },
];

const renderParcels = async ({
  columnWidthsKey = 'parcels',
  features,
  tableWidths,
}: RenderArgs = {}) => {
  await act(async () => {
    renderGroupedTableRoute(
      <GlobalSettingsProvider
        initialSettings={{ ...INITIAL_GLOBAL_SETTINGS, tableWidths }}
      >
        <Table
          columns={COLUMNS}
          columnWidthsKey={columnWidthsKey}
          features={{ columnMenu: true, resize: true, ...features }}
          layout='static'
          response={[{ city: 'Delft', weight: 4 }]}
        />
      </GlobalSettingsProvider>,
    );
  });
};

const handleOf = (name: string) =>
  screen.getByRole('separator', { name: `Resize ${name} column` });

const readSaved = () => {
  const [entry] = persistCookie.mock.lastCall?.[0] ?? [];

  return {
    key: entry?.key,
    widths: readTableWidths({
      columnKeys: ['city', 'weight'],
      saved: parseTableWidths(entry?.value),
      tableKey: 'parcels',
    }),
  };
};

beforeAll(stubPopoverAndDialog);

beforeEach(() => {
  persistCookie.mockClear();
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width: 160,
  } as DOMRect);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('saves the width of every column when one is resized', async () => {
  await renderParcels();

  fireEvent.keyDown(handleOf('City'), { key: 'ArrowRight' });

  expect(readSaved()).toStrictEqual({
    key: 'table-widths',
    widths: { city: 168, weight: 160 },
  });
});

it('starts from the saved widths, and clears them from the column menu', async () => {
  await renderParcels({
    tableWidths: withTableWidths({
      saved: [],
      tableKey: 'parcels',
      widths: { city: 240, weight: 90 },
    }),
  });

  expect(handleOf('City').getAttribute('aria-valuenow')).toBe('240');
  expect(handleOf('Weight').getAttribute('aria-valuenow')).toBe('90');

  fireEvent.click(
    within(screen.getByRole('columnheader', { name: /^City/u }))
      .getAllByRole('button')
      .at(-1) as HTMLElement,
  );
  fireEvent.click(await screen.findByText('Reset Column Widths'));

  expect(readSaved()).toStrictEqual({ key: 'table-widths', widths: {} });
  expect(handleOf('City').getAttribute('aria-valuenow')).toBe('76');
});

it('resizes without saving where the app has no global settings', async () => {
  await act(async () => {
    renderGroupedTableRoute(
      <Table
        columns={COLUMNS}
        columnWidthsKey='parcels'
        features={{ resize: true }}
        layout='static'
        response={[{ city: 'Delft', weight: 4 }]}
      />,
    );
  });

  fireEvent.keyDown(handleOf('City'), { key: 'ArrowRight' });

  expect(handleOf('City').getAttribute('aria-valuenow')).toBe('168');
  expect(persistCookie).not.toHaveBeenCalled();
});

it('names its context for the React tools', () => {
  expect(TableWidthsSaveContext.displayName).toBe('TableWidthsSaveContext');
});

it('has nothing to reset before a column is resized', async () => {
  await renderParcels();

  fireEvent.click(
    within(screen.getByRole('columnheader', { name: /^City/u }))
      .getAllByRole('button')
      .at(-1) as HTMLElement,
  );

  const label = await screen.findByText('Reset Column Widths');

  expect(label.closest('button')).toHaveProperty('disabled', true);
});
