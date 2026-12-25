// @vitest-environment jsdom
import type { ReactNode } from 'react';

import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TableGroupRowSummary } from '#ui/components/Table/Table.types';

import { tableGroupKeyCellStyles } from '../TableGroupKeyCell.stylex';
import { TableGroupKeyCellView } from './TableGroupKeyCellView.component';

vi.mock('#ui/components/Table/TableGroupDisclosure', () => ({
  TableGroupDisclosure: () => <span data-testid='disclosure' />,
}));

vi.mock('../TableGroupKeyLink', () => ({
  TableGroupKeyLink: ({ text }: { readonly text: ReactNode }) => (
    <span data-testid='link'>{text}</span>
  ),
}));

const SUBTOTAL_CLASS =
  stylex.props(tableGroupKeyCellStyles.subtotalText).className ?? '';

const summaryOf = (isSubtotal: boolean): TableGroupRowSummary => ({
  aggregates: [],
  count: 2,
  isSubtotal,
  path: [{ columnKey: 'status', label: 'no_show', value: 'no_show' }],
});

type RenderViewArgs = {
  readonly isCarried?: boolean;
  readonly isInnermost?: boolean;
  readonly isSubtotal?: boolean;
};

const renderView = ({
  isCarried = false,
  isInnermost = true,
  isSubtotal = false,
}: RenderViewArgs) =>
  render(
    <TableGroupKeyCellView
      columnKey='status'
      content={<b data-testid='drawn'>No show</b>}
      disclosure={undefined}
      groupingKeys={['status']}
      isCarried={isCarried}
      isInnermost={isInnermost}
      summary={summaryOf(isSubtotal)}
      text='No show'
    />,
  );

const titled = () => screen.getByTitle('No show');

afterEach(cleanup);

describe('TableGroupKeyCellView', () => {
  it('carries the readable text alone, with no drawing', () => {
    renderView({ isCarried: true });

    const carried = screen.getByTestId('table-group-key-carried');

    expect(carried.textContent).toBe('No show');
    expect(screen.queryByTestId('drawn')).toBeNull();
  });

  it('links the content on the innermost level', () => {
    renderView({});

    expect(screen.getByTestId('link').textContent).toBe('No show');
    expect(screen.getByTestId('link').parentElement).toBe(titled());
  });

  it('draws the content unlinked on an outer level', () => {
    renderView({ isInnermost: false });

    expect(screen.queryByTestId('link')).toBeNull();
    expect(screen.getByTestId('drawn').parentElement).toBe(titled());
  });

  it('sets a subtotal in the subtotal weight', () => {
    renderView({ isSubtotal: true });

    expect(titled().className).toContain(SUBTOTAL_CLASS);
  });

  it('sets a group in the group weight', () => {
    renderView({});

    expect(titled().className).not.toContain(SUBTOTAL_CLASS);
  });
});
