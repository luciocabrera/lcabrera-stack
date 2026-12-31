// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  screen,
  waitFor,
} from '@testing-library/react';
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
const HEADING_WIDTH = 100;

const COLUMNS: readonly TableColumn<Parcel>[] = [
  { isResizable: true, key: 'weight', label: 'Weight', width: 80 },
];

type RenderParcelsArgs = {
  readonly layout: TableLayoutMode;
  readonly minWidth?: number;
};

const renderParcels = async ({ layout, minWidth }: RenderParcelsArgs) => {
  const parcels: Promise<readonly Parcel[]> = Promise.resolve([{ weight: 4 }]);

  await act(async () => {
    renderGroupedTableRoute(
      <AppProviders>
        <TableLayout<Parcel, readonly Parcel[]>
          columnsState={createEmptyColumnsState({
            columns: COLUMNS.map((column) => ({ ...column, minWidth })),
          })}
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
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function measure(this: HTMLElement) {
      return {
        width: this.style.position === 'absolute' ? HEADING_WIDTH : DRAWN_WIDTH,
      } as DOMRect;
    },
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
    const handle = await renderParcels({ layout });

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
    const handle = await renderParcels({ layout });

    fireEvent.keyDown(handle, { key: 'ArrowRight' });

    expect(widthOf(handle)).toBe(width);
  },
);

it.each([
  { layout: 'static', tabIndex: 0 },
  { layout: 'virtual', tabIndex: -1 },
] as const)(
  'the handle has tab index $tabIndex in the $layout layout',
  async ({ layout, tabIndex }) => {
    const handle = await renderParcels({ layout });

    expect(handle.tabIndex).toBe(tabIndex);
  },
);

it.each(['static', 'virtual'] as const)(
  'a double click and Enter bring back the first width in the %s layout',
  async (layout) => {
    const handle = await renderParcels({ layout });
    fireEvent.focus(handle);
    const firstWidth = widthOf(handle);

    expect(firstWidth).toBe(layout === 'static' ? '164' : '80');

    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(widthOf(handle)).not.toBe(firstWidth);
    fireEvent.doubleClick(handle);
    await waitFor(() => {
      expect(widthOf(handle)).toBe(firstWidth);
    });

    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    fireEvent.keyDown(handle, { key: 'Enter' });
    await waitFor(() => {
      expect(widthOf(handle)).toBe(firstWidth);
    });
  },
);

it.each([
  { layout: 'static', minWidth: undefined, width: '100' },
  { layout: 'static', minWidth: 72, width: '72' },
  { layout: 'virtual', minWidth: undefined, width: '76' },
] as const)(
  'stops at $width in the $layout layout with the declared minimum $minWidth',
  async ({ layout, minWidth, width }) => {
    const handle = await renderParcels({ layout, minWidth });

    fireEvent.mouseDown(handle, { clientX: 400 });
    fireEvent.mouseMove(document, { clientX: 0 });
    fireEvent.mouseUp(document, { clientX: 0 });
    expect(widthOf(handle)).toBe(width);

    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    fireEvent.keyDown(handle, { key: 'Home' });
    expect(widthOf(handle)).toBe(width);
  },
);
