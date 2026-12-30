// @vitest-environment jsdom

import type { ReactNode } from 'react';

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { PersistCookieEntry } from '#ui/routing/actions/routing.types';
import type { GlobalTableDisplayPreferences } from '#ui/types/globalSettings.types';

import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';
import { INITIAL_GLOBAL_SETTINGS } from '#ui/contexts/GlobalSettingsContext/GlobalSettingsContext.constants';
import { NotificationProvider } from '#ui/contexts/NotificationContext';
import { buildSetCookieHeaders } from '#ui/routing/actions/buildSetCookieHeaders.util';

import type { TableColumn, TableDensity, TableMetaState } from './Table.types';

import { FiltersDataProvider } from './contexts/FiltersData';
import { TableConfigProvider } from './contexts/TableConfig';
import { TableOwnStackContext } from './contexts/TableConfig/TableOwnStackContext.context';
import { TablePersistenceContext } from './contexts/TableConfig/TablePersistenceContext.context';
import { TableFocusProvider } from './contexts/TableFocus';
import { Table } from './Table.component';
import { readPersistedUiFlagsFromCookie } from './utils/readPersistedUiFlagsFromCookie.util';
import { toChromeUiFlags } from './utils/toChromeUiFlags.util';

type Reading = {
  readonly id: number;
  readonly value: number;
};

type ReadingPage = {
  readonly rows: readonly Reading[];
};

type RenderReadingsArgs = {
  readonly density?: TableDensity;
  readonly globalDisplay?: GlobalTableDisplayPreferences;
  readonly metaState: Partial<TableMetaState>;
  readonly persistence?: TablePersistence;
};

type TablePersistence = NonNullable<
  React.ContextType<typeof TablePersistenceContext>
>;

const COLUMNS: readonly TableColumn<Reading>[] = [
  { isPrimaryKey: true, key: 'id', label: 'Id' },
  { dataType: 'number', key: 'value', label: 'Value' },
];

const ROWS: readonly Reading[] = Array.from({ length: 20 }, (_unused, id) => ({
  id,
  value: id,
}));

afterEach(cleanup);

const renderInRouter = (content: ReactNode) => {
  const Stub = createRoutesStub([{ Component: () => content, path: '/' }]);

  return render(<Stub />);
};

const renderReadings = ({
  density,
  globalDisplay = {},
  metaState,
  persistence,
}: RenderReadingsArgs) =>
  renderInRouter(
    <GlobalSettingsProvider
      initialSettings={{
        ...INITIAL_GLOBAL_SETTINGS,
        tableDisplay: globalDisplay,
      }}
    >
      <NotificationProvider>
        <TablePersistenceContext value={persistence}>
          <TableConfigProvider<Reading>
            columnsState={{ columns: [...COLUMNS] }}
            metaState={metaState}
          >
            <TableFocusProvider>
              <FiltersDataProvider<Reading> columns={[...COLUMNS]}>
                <TableOwnStackContext value>
                  <Table<Reading, ReadingPage>
                    columns={COLUMNS}
                    dataSelector={(page) => page.rows}
                    density={density}
                    response={{ rows: ROWS }}
                  />
                </TableOwnStackContext>
              </FiltersDataProvider>
            </TableFocusProvider>
          </TableConfigProvider>
        </TablePersistenceContext>
      </NotificationProvider>
    </GlobalSettingsProvider>,
  );

const bodyRowHeight = () =>
  screen
    .getAllByRole('row')
    .find((row) => row.closest('tbody') !== null)
    ?.style.getPropertyValue('--x-height');

const headerRowHeight = () =>
  screen
    .getAllByRole('row')
    .find((row) => row.closest('thead') !== null)
    ?.style.getPropertyValue('--x-height');

const READINGS_TITLE = { plural: 'Readings', singular: 'Reading' } as const;

const titleBarClass = () =>
  screen.getByRole('heading', { name: 'Readings' }).className;

const PINNED_OPEN = {
  isTableSettingsOpen: true,
  isTableSettingsPinned: true,
  tableSettingsSelectedTab: 'display',
} as const;

const ROW_DENSITY = 'Rows';
const HEADER_DENSITY = 'Column headers';
const TITLE_DENSITY = 'Title bar';

type PickLevelArgs = {
  readonly group?: string;
  readonly label: string;
};

const pickLevel = ({ group = ROW_DENSITY, label }: PickLevelArgs) => {
  fireEvent.click(
    within(screen.getByRole('group', { name: group })).getByRole('radio', {
      name: label,
    }),
  );
};

const clickFooter = (label: 'Accept' | 'Cancel') => {
  fireEvent.click(screen.getByRole('button', { name: label }));
};

const checkedLevel = (group: string = ROW_DENSITY) =>
  within(screen.getByRole('group', { name: group }))
    .getAllByRole<HTMLInputElement>('radio')
    .find((radio) => radio.checked)?.value;

const collectUiFlagsEntries = (persistence: TablePersistence) =>
  [
    ...vi
      .mocked(persistence.uiFlags)
      .mock.calls.flatMap(([entries]) => entries),
    ...vi
      .mocked(persistence.tableState)
      .mock.calls.flatMap(([entries]) => entries),
  ]
    .filter((entry: PersistCookieEntry) => entry.key?.endsWith('uiFlags'))
    .map(({ key = '', value = '' }: PersistCookieEntry) => ({ key, value }));

const readPersistedChromeFlags = (persistence: TablePersistence) => {
  const cookieString = (
    buildSetCookieHeaders({
      entries: collectUiFlagsEntries(persistence),
      expiresAt: new Date('2100-01-01T00:00:00.000Z'),
    }).get('Set-Cookie') ?? ''
  ).split(';', 1)[0];

  return toChromeUiFlags(
    readPersistedUiFlagsFromCookie({
      cookieString,
      persistenceKey: 'readings',
    }),
  );
};

const createPersistence = () =>
  ({
    columnSizing: vi.fn(),
    tableSearch: vi.fn(),
    tableSearchChange: vi.fn(),
    tableState: vi.fn(),
    uiFlags: vi.fn(),
  }) as unknown as TablePersistence;

describe('the settings drawer density choice', () => {
  it('leaves the rows alone until Accept, and Cancel drops the staged level', () => {
    renderReadings({ metaState: PINNED_OPEN });

    pickLevel({ label: 'Spacious' });

    expect(bodyRowHeight()).toBe('32px');

    clickFooter('Cancel');

    expect(bodyRowHeight()).toBe('32px');
    expect(checkedLevel()).toBe('default');
  });

  it('applies the staged level on Accept', () => {
    renderReadings({ metaState: PINNED_OPEN });

    pickLevel({ label: 'Spacious' });
    clickFooter('Accept');

    expect(bodyRowHeight()).toBe('48px');
    expect(checkedLevel()).toBe('spacious');
  });

  it('persists an accepted level so a reload renders it again', () => {
    const persistence = createPersistence();

    renderReadings({
      metaState: { ...PINNED_OPEN, persistenceKey: 'readings' },
      persistence,
    });

    pickLevel({ label: 'Dense' });
    clickFooter('Accept');

    const entries = collectUiFlagsEntries(persistence);
    const cookieString = (
      buildSetCookieHeaders({
        entries,
        expiresAt: new Date('2100-01-01T00:00:00.000Z'),
      }).get('Set-Cookie') ?? ''
    ).split(';', 1)[0];
    const reloadedMeta = toChromeUiFlags(
      readPersistedUiFlagsFromCookie({
        cookieString,
        persistenceKey: 'readings',
      }),
    );

    expect(entries).toHaveLength(1);
    expect(reloadedMeta.density).toBe('dense');

    cleanup();
    renderReadings({
      metaState: { ...reloadedMeta, persistenceKey: 'readings' },
    });

    expect(bodyRowHeight()).toBe('24px');
  });

  it('writes no density when Accept leaves the level as it was', () => {
    const persistence = createPersistence();

    renderReadings({
      metaState: { ...PINNED_OPEN, persistenceKey: 'readings' },
      persistence,
    });

    clickFooter('Accept');

    expect(bodyRowHeight()).toBe('32px');
    expect(
      collectUiFlagsEntries(persistence).some((entry) =>
        entry.value.includes('density'),
      ),
    ).toBe(false);
  });

  it('sets the header row apart from the body, and persists it', () => {
    const persistence = createPersistence();

    renderReadings({
      metaState: { ...PINNED_OPEN, persistenceKey: 'readings' },
      persistence,
    });

    pickLevel({ group: HEADER_DENSITY, label: 'Spacious' });
    clickFooter('Accept');

    expect(headerRowHeight()).toBe('48px');
    expect(bodyRowHeight()).toBe('32px');

    expect(readPersistedChromeFlags(persistence).headerDensity).toBe(
      'spacious',
    );
  });

  it('resizes the title bar alone on Accept, and persists it', () => {
    const persistence = createPersistence();

    renderReadings({
      metaState: {
        ...PINNED_OPEN,
        persistenceKey: 'readings',
        title: READINGS_TITLE,
      },
      persistence,
    });

    const before = titleBarClass();

    pickLevel({ group: TITLE_DENSITY, label: 'Spacious' });

    expect(titleBarClass()).toBe(before);

    clickFooter('Accept');

    expect(titleBarClass()).not.toBe(before);
    expect(bodyRowHeight()).toBe('32px');
    expect(headerRowHeight()).toBe('32px');
    expect(checkedLevel(TITLE_DENSITY)).toBe('spacious');

    expect(readPersistedChromeFlags(persistence).titleDensity).toBe('spacious');
  });

  it('keeps the title bar, and its level, on a table with no title, icon or actions', () => {
    renderReadings({ metaState: PINNED_OPEN });

    const titleBar = () =>
      screen.getByRole('button', { name: 'Table settings' }).parentElement
        ?.parentElement?.parentElement?.parentElement?.className;
    const before = titleBar();

    expect(screen.queryByRole('heading', { name: 'Readings' })).toBeNull();
    expect(before).toBeDefined();

    pickLevel({ group: TITLE_DENSITY, label: 'Spacious' });
    clickFooter('Accept');

    expect(titleBar()).not.toBe(before);
  });

  it('drops the table level on Default, so the rows fall back to the global default', () => {
    renderReadings({
      globalDisplay: { density: 'comfortable' },
      metaState: { ...PINNED_OPEN, density: 'dense' },
    });

    expect(bodyRowHeight()).toBe('24px');

    pickLevel({ label: 'Default (Comfortable)' });
    clickFooter('Accept');

    expect(bodyRowHeight()).toBe('40px');
    expect(checkedLevel()).toBe('default');
  });

  it('takes the global default when neither the table nor the prop names a level', () => {
    renderReadings({
      globalDisplay: { density: 'spacious', headerDensity: 'dense' },
      metaState: {},
    });

    expect(bodyRowHeight()).toBe('48px');
    expect(headerRowHeight()).toBe('24px');
  });

  it('lets the density prop outrank the global default', () => {
    renderReadings({
      density: 'dense',
      globalDisplay: { density: 'spacious' },
      metaState: {},
    });

    expect(bodyRowHeight()).toBe('24px');
  });

  it('sizes the title bar from the global default, and from the rows when that is unset', () => {
    renderReadings({ metaState: { title: READINGS_TITLE } });

    const followingCompactRows = titleBarClass();

    cleanup();
    renderReadings({
      globalDisplay: { titleDensity: 'dense' },
      metaState: { title: READINGS_TITLE },
    });

    const dense = titleBarClass();

    cleanup();
    renderReadings({ density: 'dense', metaState: { title: READINGS_TITLE } });

    expect(dense).not.toBe(followingCompactRows);
    expect(titleBarClass()).toBe(dense);
  });
});
