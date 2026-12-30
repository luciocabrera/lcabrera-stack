// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { TableMetaState } from '#ui/components/Table/Table.types';

import { useGetTableDefaultGroupFold } from './expansion/selectors';
import { useGetTableHasSingleRowSubtotals } from './expansion/selectors/useGetTableHasSingleRowSubtotals.hook';
import { TableConfigProvider } from './TableConfigContext.provider';

const Settings = () => (
  <output>
    {JSON.stringify([
      useGetTableDefaultGroupFold(),
      useGetTableHasSingleRowSubtotals(),
    ])}
  </output>
);

const renderSettings = (metaState?: Partial<TableMetaState>) => (
  <TableConfigProvider metaState={metaState}>
    <Settings />
  </TableConfigProvider>
);

afterEach(cleanup);

describe('the expansion settings of TableConfigProvider', () => {
  it('follow a later metaState', () => {
    const { rerender } = render(renderSettings());

    expect(screen.getByRole('status').textContent).toBe('["expanded",null]');

    rerender(
      renderSettings({
        defaultGroupFold: 'collapsed',
        hasSingleRowSubtotals: false,
      }),
    );

    expect(screen.getByRole('status').textContent).toBe('["collapsed",false]');
  });
});
