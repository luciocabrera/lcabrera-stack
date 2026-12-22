import { z } from 'zod';

const tenantIdSchema = z.guid();

type ToTenantIdArgs = {
  readonly tenantId: string;
};

export const toTenantId = ({ tenantId }: ToTenantIdArgs) => {
  if (!tenantIdSchema.safeParse(tenantId).success) {
    throw new RangeError('tenantId must be a uuid.');
  }

  return tenantId.toLowerCase();
};
