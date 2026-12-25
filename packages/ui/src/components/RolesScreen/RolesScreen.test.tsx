// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { createContext, use, useState } from 'react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { RolesScreen } from '#ui/components/RolesScreen';
import { tableHeaderCellStyles } from '#ui/components/Table/TableHeaderCell/TableHeaderCell.stylex';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import type {
  RolesScreenChange,
  RolesScreenPermission,
  RolesScreenProps,
} from './RolesScreen.types';

const PERMISSIONS: readonly RolesScreenPermission[] = [
  { action: 'create', key: 'create_invoices', resource: 'invoices' },
  { action: 'read', key: 'read_invoices', resource: 'invoices' },
  { action: 'read', key: 'read_reports', resource: 'reports' },
  {
    action: 'export',
    isRetired: true,
    key: 'export_reports',
    resource: 'reports',
  },
  { action: 'void', key: 'void_invoices', resource: 'invoices' },
];

const ROLE_KEYS = ['read_invoices', 'export_reports'];

const LABELLED = {
  actionLabels: { create: 'Create', export: 'Export', read: 'Read' },
  resourceLabels: { invoices: 'Invoices' },
};

const overrides = stylex.create({ wide: { minWidth: 640 } });

const onSave = vi.fn<(change: RolesScreenChange) => void>();

type RenderScreenArgs = Partial<RolesScreenProps> & {
  readonly path?: string;
};

const PropsContext = createContext<Partial<RolesScreenProps>>({});

const Page = () => (
  <RolesScreen
    onSave={onSave}
    permissions={PERMISSIONS}
    roleKeys={ROLE_KEYS}
    {...use(PropsContext)}
  />
);

const SavingPage = () => {
  const [roleKeys, setRoleKeys] = useState<readonly string[]>(ROLE_KEYS);

  return (
    <RolesScreen
      onSave={({ grantedKeys }) => {
        setRoleKeys(grantedKeys);
      }}
      permissions={PERMISSIONS}
      roleKeys={roleKeys}
    />
  );
};

const Stub = createRoutesStub([
  { Component: Page, path: '/' },
  { Component: SavingPage, path: '/saving' },
]);

const renderScreen = ({ path = '/', ...props }: RenderScreenArgs = {}) =>
  render(
    <PropsContext value={props}>
      <Stub initialEntries={[path]} />
    </PropsContext>,
  );

const describeCell = (cell: Element) => {
  const box = cell.querySelector('input');

  if (box === null) return cell.textContent;

  const state = [
    box.checked ? 'on' : 'off',
    box.disabled && 'disabled',
    box.hasAttribute('aria-describedby') && 'described',
  ];

  return [box.getAttribute('aria-label'), ...state.filter(Boolean)].join(' ');
};

const readGrid = async () =>
  within(await screen.findByRole('table'))
    .getAllByRole('row')
    .map((row) =>
      [...row.querySelectorAll('th, td')].map((cell) => describeCell(cell)),
    );

const toggle = (name: string) => {
  fireEvent.click(screen.getByRole('checkbox', { name }));
};

const getSave = () => screen.getByRole<HTMLButtonElement>('button');

afterEach(() => {
  cleanup();
  onSave.mockClear();
});

describe('RolesScreen', () => {
  it('draws a row per resource and a column per action, ticking the role keys', async () => {
    renderScreen();

    expect(await readGrid()).toStrictEqual([
      ['Resource', 'create', 'read', 'export', 'void'],
      [
        'invoices',
        'create invoices off',
        'read invoices on',
        '',
        'void invoices off',
      ],
      [
        'reports',
        '',
        'read reports off',
        'export reports on disabled described',
        '',
      ],
    ]);
  });

  it.each(['actions', 'label'])(
    'keeps an action named %s, like a column key the grid or the table already holds, a column of tick boxes',
    async (action) => {
      renderScreen({
        permissions: [{ action, key: 'grant_reports', resource: 'reports' }],
        roleKeys: [],
      });

      expect(await readGrid()).toStrictEqual([
        ['Resource', action],
        ['reports', `${action} reports off`],
      ]);
    },
  );

  it('shows every header label whole, with no sort to announce', async () => {
    renderScreen();

    const headers = within(await screen.findByRole('table')).getAllByRole(
      'columnheader',
    );

    expect(
      headers.flatMap((header) => [
        header.hasAttribute('aria-sort'),
        hasStylexStyle({
          element: within(header).getByTestId('table-header-label'),
          style: tableHeaderCellStyles.staticLabel,
        }),
      ]),
    ).toStrictEqual(Array.from({ length: 10 }, () => false));
  });

  it.each([
    {
      expected: ['Create Invoices', 'Read reports'],
      name: 'the row and column labels',
      props: LABELLED,
    },
    {
      expected: ['Raise an invoice', 'Read reports'],
      name: 'its own label over the row and column labels',
      props: {
        ...LABELLED,
        permissionLabels: { create_invoices: 'Raise an invoice' },
      },
    },
    {
      expected: ['Invoices / Create', 'reports / Read'],
      name: 'the translation that joins the row and column labels',
      props: {
        ...LABELLED,
        labels: {
          permission: ({ action, resource }: Record<string, string>) =>
            [resource, action].join(' / '),
        },
      },
    },
  ])('names each tick box from $name', async ({ expected, props }) => {
    renderScreen(props);

    const table = await screen.findByRole('table');

    expect(
      within(table)
        .getAllByRole('checkbox')
        .map((box) => box.getAttribute('aria-label')),
    ).toEqual(expect.arrayContaining(expected));
  });

  it('reports the keys ticked and cleared to onSave', async () => {
    renderScreen();
    await screen.findByRole('table');

    toggle('create invoices');
    toggle('read invoices');
    fireEvent.click(getSave());

    expect(onSave.mock.calls).toStrictEqual([
      [
        {
          addedKeys: ['create_invoices'],
          grantedKeys: ['export_reports', 'create_invoices'],
          removedKeys: ['read_invoices'],
        },
      ],
    ]);
  });

  it('offers the save only while the ticks differ from the role keys', async () => {
    renderScreen({ labels: { save: 'Store' } });
    await screen.findByRole('table');

    const states = [getSave().disabled];

    toggle('void invoices');
    states.push(getSave().disabled);
    toggle('void invoices');
    states.push(getSave().disabled);

    expect([getSave().textContent, states]).toStrictEqual([
      'Store',
      [true, false, true],
    ]);
  });

  it('measures the change against the role keys as they are after a save', async () => {
    renderScreen({ path: '/saving' });
    await screen.findByRole('table');

    toggle('void invoices');
    fireEvent.click(getSave());

    expect(getSave().disabled).toBe(true);
  });

  it('leaves a cell with no permission empty, still a cell of its row', async () => {
    renderScreen();

    const [, cell] = within(
      await screen.findByRole('row', { name: /^reports/u }),
    ).getAllByRole('cell');

    expect([
      cell?.textContent,
      cell?.querySelector('input'),
      cell?.closest('[aria-hidden]'),
      screen.getAllByRole('cell').length,
    ]).toStrictEqual(['', null, null, 10]);
  });

  it.each([
    {
      expected: { checked: true, description: 'Retired' },
      name: 'export reports',
      props: {},
    },
    {
      expected: { checked: false, description: 'Retired' },
      name: 'export reports',
      props: { roleKeys: [] },
    },
    {
      expected: { checked: false, description: 'You cannot change this' },
      name: 'create invoices',
      props: { grantableKeys: ['read_invoices'] },
    },
    {
      expected: { checked: false, description: 'Not yours' },
      name: 'create invoices',
      props: { grantableKeys: [], labels: { notGrantable: 'Not yours' } },
    },
  ])(
    'disables $name, ticked $expected.checked as the role holds it, and says $expected.description',
    async ({ expected, name, props }) => {
      renderScreen(props);
      await screen.findByRole('table');

      const box = screen.getByRole<HTMLInputElement>('checkbox', {
        description: expected.description,
        name,
      });

      expect([box.checked, box.disabled]).toStrictEqual([
        expected.checked,
        true,
      ]);
    },
  );

  it('leaves every key that is not retired open when no grantable keys are given', async () => {
    renderScreen();
    await screen.findByRole('table');

    expect(
      screen
        .getAllByRole<HTMLInputElement>('checkbox')
        .filter((box) => !box.disabled)
        .map((box) => box.getAttribute('aria-label')),
    ).toStrictEqual([
      'create invoices',
      'read invoices',
      'void invoices',
      'read reports',
    ]);
  });

  it('shows the system role read-only, every box ticked and disabled, with no save', async () => {
    renderScreen({ isSystemRole: true, roleKeys: [] });

    const table = await screen.findByRole('table', {
      description: 'This role holds every permission and cannot be changed.',
    });
    const boxes = within(table).getAllByRole<HTMLInputElement>('checkbox');

    expect([
      boxes.length,
      boxes.every((box) => box.checked && box.disabled),
      screen.queryByRole('button'),
    ]).toStrictEqual([PERMISSIONS.length, true, null]);
  });

  it('names the grid with the title and puts customStylex last on it', async () => {
    renderScreen({
      customStylex: overrides.wide,
      labels: { resource: 'Area', title: 'Access' },
    });

    const table = await screen.findByRole('table', { name: 'Access' });

    expect([
      hasStylexStyle({ element: table, style: overrides.wide }),
      within(table).getAllByRole('columnheader')[0]?.textContent,
      screen.getByText<HTMLLabelElement>('Access', { selector: 'label' })
        .htmlFor,
    ]).toStrictEqual([true, 'Area', table.id]);
  });
});
