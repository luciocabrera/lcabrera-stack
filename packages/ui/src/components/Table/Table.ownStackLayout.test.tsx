// @vitest-environment jsdom

import { cleanup, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vite-plus/test';

import { renderTableCookieRoute } from '#ui/utils/tests/renderTableCookieRoute.util';

import type { TableColumn } from './Table.types';

import { useColumnsStore } from './contexts/TableConfig/columns/useColumnsStore.hook';
import { Table } from './Table.component';

type Parcel = { readonly weight: number };

const ContentSizedProbe = () => {
  const isContentSized = useColumnsStore<boolean | undefined, Parcel>(
    (state) => state.columns[0]?.isContentSized,
  );

  return <span data-testid='probe'>{String(isContentSized)}</span>;
};

const COLUMNS: readonly TableColumn<Parcel>[] = [
  { key: 'weight', label: 'Weight', render: () => <ContentSizedProbe /> },
];

afterEach(cleanup);

it.each([
  { isContentSized: 'true', layout: 'static' },
  { isContentSized: 'undefined', layout: 'virtual' },
] as const)(
  'a table with a store of its own knows whether its columns grow in the $layout layout',
  async ({ isContentSized, layout }) => {
    await renderTableCookieRoute(
      <Table<Parcel, readonly Parcel[]>
        columns={COLUMNS}
        layout={layout}
        response={[{ weight: 4 }]}
      />,
    );

    const probe = await screen.findByTestId('probe');

    expect(probe.textContent).toBe(isContentSized);
  },
);
