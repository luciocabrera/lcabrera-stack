import { describe, expect, it } from 'vite-plus/test';

import { toRolesScreenGrid } from './toRolesScreenGrid.util';

const CREATE_INVOICES = {
  action: 'create',
  key: 'create_invoices',
  resource: 'invoices',
};
const READ_REPORTS = {
  action: 'read',
  key: 'read_reports',
  resource: 'reports',
};
const READ_INVOICES = {
  action: 'read',
  key: 'read_invoices',
  resource: 'invoices',
};

describe('toRolesScreenGrid', () => {
  it('lists each resource and action once, in the order they first appear, labelled when a label is given', () => {
    const { actions, rows } = toRolesScreenGrid({
      permissions: [CREATE_INVOICES, READ_REPORTS, READ_INVOICES],
      resourceLabels: { invoices: 'Invoices' },
    });

    expect({
      actions,
      rows: rows.map(({ label, permissions, resource }) => [
        resource,
        label,
        Object.fromEntries(permissions),
      ]),
    }).toStrictEqual({
      actions: ['create', 'read'],
      rows: [
        [
          'invoices',
          'Invoices',
          { create: CREATE_INVOICES, read: READ_INVOICES },
        ],
        ['reports', 'reports', { read: READ_REPORTS }],
      ],
    });
  });

  it('labels each resource as it is spelled when no labels are given', () => {
    expect(
      toRolesScreenGrid({ permissions: [READ_REPORTS] }).rows.map(
        ({ label }) => label,
      ),
    ).toStrictEqual(['reports']);
  });

  it('draws nothing for no permissions', () => {
    expect(toRolesScreenGrid({ permissions: [] })).toStrictEqual({
      actions: [],
      rows: [],
    });
  });
});
