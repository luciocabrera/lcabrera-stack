// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { RowActionsTables } from './RowActionsTables.component';
import { toRepairActions } from './toRepairActions.util';

const summarize = (item: string) =>
  toRepairActions({ item, onDone: vi.fn() })
    .filter(({ isHidden }) => !isHidden)
    .map(({ disabledReason, id, isDanger, label, to }) => [
      id,
      label,
      to,
      disabledReason,
      isDanger,
    ]);

beforeEach(async () => {
  const Stub = createRoutesStub([{ Component: RowActionsTables, path: '/' }]);

  await act(async () => render(<Stub />));
});

afterEach(cleanup);

describe('RowActionsTables', () => {
  it('shows the actions of each repair in both tables', () => {
    for (const name of [
      'Repairs with actions',
      'Repairs with actions in a narrow box',
    ])
      expect(screen.getByRole('table', { name })).toBeDefined();

    for (const name of ['Row actions: Oak chair', 'Mark as paid: Sailcloth'])
      expect(screen.getAllByRole('button', { name })).toHaveLength(2);

    expect(
      screen
        .getAllByRole('link', { name: 'View details: Garden gate' })
        .map((link) => link.getAttribute('href')),
    ).toEqual(['/?repair=Garden%20gate', '/?repair=Garden%20gate']);
  });

  it('names the actions column and lets a reader sort the others', () => {
    expect(
      screen.getAllByRole('columnheader', { name: 'Actions' }),
    ).toHaveLength(2);
    expect(
      screen.getAllByRole('button', { name: 'Item column actions' }),
    ).toHaveLength(2);
  });

  it('says nothing for an action that is unavailable', () => {
    fireEvent.click(
      screen.getAllByRole('button', { name: 'Mark as paid: Sailcloth' })[0] ??
        document.body,
    );

    expect(screen.getByRole('status').textContent).toBe('');
  });
});

describe('toRepairActions', () => {
  it.each([
    {
      actions: [
        ['view', 'View details', '?repair=Oak%20chair', undefined, undefined],
        ['pay', 'Mark as paid', undefined, undefined, undefined],
        ['send', 'Send the invoice', undefined, 'Sent on January 4', undefined],
        ['remove', 'Remove', undefined, undefined, true],
      ],
      item: 'Oak chair',
    },
    {
      actions: [
        ['view', 'View details', '?repair=Garden%20gate', undefined, undefined],
      ],
      item: 'Garden gate',
    },
    {
      actions: [
        ['pay', 'Mark as paid', undefined, 'No price agreed yet', undefined],
      ],
      item: 'Sailcloth',
    },
  ])('gives $item its own actions', ({ actions, item }) => {
    expect(summarize(item)).toEqual(actions);
  });

  it('reports what was done', () => {
    const onDone = vi.fn();

    const actions = toRepairActions({ item: 'Oak chair', onDone });

    for (const { onSelect } of actions) onSelect?.();

    expect(onDone.mock.calls).toEqual([
      ['Oak chair is paid'],
      ['The invoice for Oak chair is sent'],
      ['Oak chair is removed'],
    ]);
  });
});
