import { toTenantId } from '../db/to-tenant-id.util.ts';

type ToOptionalColumnsArgs = {
  readonly scope?: string;
  readonly tenantId?: string;
};

export const toOptionalColumns = ({
  scope,
  tenantId,
}: ToOptionalColumnsArgs) => {
  if (scope === '') {
    throw new RangeError('scope must not be empty.');
  }

  return [
    { name: 'scope', value: scope },
    {
      name: 'tenant_id',
      value: tenantId === undefined ? undefined : toTenantId({ tenantId }),
    },
  ].filter((column) => column.value !== undefined);
};
