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
  it('lists each resource and action once, in the order they first appear', () => {
    const { actions, rows } = toRolesScreenGrid([
      CREATE_INVOICES,
      READ_REPORTS,
      READ_INVOICES,
    ]);

    expect({
      actions,
      rows: rows.map(({ permissions, resource }) => [
        resource,
        Object.fromEntries(permissions),
      ]),
    }).toStrictEqual({
      actions: ['create', 'read'],
      rows: [
        ['invoices', { create: CREATE_INVOICES, read: READ_INVOICES }],
        ['reports', { read: READ_REPORTS }],
      ],
    });
  });

  it('draws nothing for no permissions', () => {
    expect(toRolesScreenGrid([])).toStrictEqual({ actions: [], rows: [] });
  });
});
