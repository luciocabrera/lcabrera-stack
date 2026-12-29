// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { StatusBadgeTone } from '#ui/components/StatusBadge';

import { StatusBadge } from '#ui/components/StatusBadge';
import { statusBadgeVars } from '#ui/components/StatusBadge/statusBadgeVars.stylex';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { compileStylexCode } from '#ui/utils/tests/compileStylexCode.util';
import { createStylexDeclarationReader } from '#ui/utils/tests/createStylexDeclarationReader.util';

import type { TableColumn } from './Table.types';

import { Table } from './Table.component';

type Item = { readonly id: number; readonly state: string };

const SOURCES = import.meta.glob<string>(
  [
    '/src/components/StatusBadge/StatusBadge.stylex.ts',
    '/src/components/StatusBadge/statusBadgeVars.stylex.ts',
    '/src/components/Table/TableBodyCell/TableBodyCell.stylex.ts',
  ],
  { eager: true, import: 'default', query: '?raw' },
);

const VARS_PATH = '/src/components/StatusBadge/statusBadgeVars.stylex.ts';

const COLUMNS: readonly TableColumn<Item>[] = [
  {
    key: 'state',
    label: 'State',
    render: ({ state }) => <StatusBadge label={state} tone='neutral' />,
  },
];

const read = await createStylexDeclarationReader(SOURCES);

const toPropertyName = (variable: string) => variable.slice(4, -1);

const readEdge = (tone: StatusBadgeTone) => {
  render(<StatusBadge label={tone} tone={tone} />);

  return read({ element: screen.getByText(tone), property: 'box-shadow' });
};

afterEach(cleanup);

describe('StatusBadge in a table cell', () => {
  it('gets a small block padding and an edge in the colour of its text', () => {
    render(
      <Table
        columns={COLUMNS}
        layout='static'
        response={[{ id: 1, state: 'Draft' }]}
        title='Items'
      />,
    );

    const cell = screen.getByRole('cell', { name: 'Draft' });

    expect({
      edge: read({
        element: cell,
        property: toPropertyName(statusBadgeVars.edge),
      }),
      paddingBlock: read({
        element: cell,
        property: toPropertyName(statusBadgeVars.paddingBlock),
      }),
    }).toStrictEqual({ edge: 'currentColor', paddingBlock: '2px' });
  });

  it('reads both from the place it is drawn in', () => {
    render(<StatusBadge label='Draft' tone='neutral' />);

    const badge = screen.getByText('Draft');

    expect([
      read({ element: badge, property: 'padding-block' }),
      read({ element: badge, property: 'box-shadow' }),
    ]).toStrictEqual([
      statusBadgeVars.paddingBlock,
      `inset 0 0 0 1px ${statusBadgeVars.edge}`,
    ]);
  });

  it.each(['error', 'info', 'neutral', 'success', 'warning'] as const)(
    'draws the edge of its place on the %s tone',
    (tone) => {
      expect(readEdge(tone)).toBe(`inset 0 0 0 1px ${statusBadgeVars.edge}`);
    },
  );

  it('has no edge and the usual padding outside a table', async () => {
    const css = await compileStylexCode({
      path: VARS_PATH.replace('/src/', ''),
      source: SOURCES[VARS_PATH] ?? '',
    });

    expect(css).toContain(
      `${toPropertyName(statusBadgeVars.edge)}:transparent`,
    );
    expect(css).toContain(
      `${toPropertyName(statusBadgeVars.paddingBlock)}:${spacing.xs}`,
    );
  });
});
