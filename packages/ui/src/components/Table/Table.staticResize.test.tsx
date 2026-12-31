// @vitest-environment jsdom

import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test';

import type {
  TableColumn,
  TableLayoutMode,
} from '#ui/components/Table/Table.types';

import { AppProviders } from '#ui/components/AppProviders';
import { createEmptyColumnsState } from '#ui/components/Table/utils/createEmptyColumnsState.util';
import { renderGroupedTableRoute } from '#ui/utils/tests/renderGroupedTableRoute.util';

import { TableLayout } from './TableLayout';

type Parcel = { readonly weight: number };

const DRAWN_WIDTH = 164;

const COLUMNS: readonly TableColumn<Parcel>[] = [
  { isResizable: true, key: 'weight', label: 'Weight', width: 80 },
];

const renderParcels = async (layout: TableLayoutMode) => {
  const parcels: Promise<readonly Parcel[]> = Promise.resolve([{ weight: 4 }]);

  await act(async () => {
    renderGroupedTableRoute(
      <AppProviders>
        <TableLayout<Parcel, readonly Parcel[]>
          columnsState={createEmptyColumnsState({ columns: COLUMNS })}
          dataPromise={parcels}
          features={{ resize: true }}
          layout={layout}
          metaState={{ persistenceKey: 'static-resize' }}
        />
      </AppProviders>,
    );
    await parcels;
  });

  return screen.getByRole('separator');
};

const widthOf = (handle: HTMLElement) => handle.getAttribute('aria-valuenow');

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(
    DRAWN_WIDTH,
  );
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it.each([
  { layout: 'static', width: '204' },
  { layout: 'virtual', width: '120' },
] as const)(
  'a drag of 40px starts from the width the $layout layout draws',
  async ({ layout, width }) => {
    const handle = await renderParcels(layout);

    fireEvent.mouseDown(handle, { clientX: 100 });
    fireEvent.mouseMove(document, { clientX: 140 });
    fireEvent.mouseUp(document, { clientX: 140 });

    expect(widthOf(handle)).toBe(width);
  },
);

it.each([
  { layout: 'static', width: '172' },
  { layout: 'virtual', width: '88' },
] as const)(
  'a key press starts from the width the $layout layout draws',
  async ({ layout, width }) => {
    const handle = await renderParcels(layout);

    fireEvent.keyDown(handle, { key: 'ArrowRight' });

    expect(widthOf(handle)).toBe(width);
  },
);
