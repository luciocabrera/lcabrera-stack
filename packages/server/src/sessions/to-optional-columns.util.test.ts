import { describe, expect, it } from 'vite-plus/test';

import { toOptionalColumns } from './to-optional-columns.util.ts';

const TENANT_ID = '0198c0de-0000-7000-8000-0000000000aa';

describe('toOptionalColumns', () => {
  it.each([
    { args: {}, columns: [] },
    {
      args: { scope: 'password' },
      columns: [{ name: 'scope', value: 'password' }],
    },
    {
      args: { tenantId: TENANT_ID.toUpperCase() },
      columns: [{ name: 'tenant_id', value: TENANT_ID }],
    },
    {
      args: { scope: 'password', tenantId: TENANT_ID },
      columns: [
        { name: 'scope', value: 'password' },
        { name: 'tenant_id', value: TENANT_ID },
      ],
    },
  ])('maps $args to the columns it names', ({ args, columns }) => {
    expect(toOptionalColumns(args)).toEqual(columns);
  });

  it.each([
    { args: { scope: '' }, message: 'scope must not be empty.' },
    { args: { tenantId: '' }, message: 'tenantId must be a uuid.' },
    { args: { tenantId: 'tenant-1' }, message: 'tenantId must be a uuid.' },
  ])('refuses $args with a RangeError', ({ args, message }) => {
    const mapping = () => toOptionalColumns(args);

    expect(mapping).toThrow(RangeError);
    expect(mapping).toThrow(message);
  });
});
