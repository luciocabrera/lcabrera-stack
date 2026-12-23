import type { SessionTable, SessionUserId } from './sessions.types.ts';

import { deleteRows } from '../db/delete-rows.util.ts';
import { toTenantId } from '../db/to-tenant-id.util.ts';

type EndUserSessionsArgs = SessionTable & {
  readonly tenantId?: string;
  readonly userId: SessionUserId;
};

export const endUserSessions = async ({
  tenantId,
  userId,
  ...target
}: EndUserSessionsArgs) => {
  const inTenant =
    tenantId === undefined
      ? []
      : [
          {
            column: 'tenant_id',
            operator: 'eq' as const,
            value: toTenantId({ tenantId }),
          },
        ];

  await deleteRows({
    ...target,
    filters: [
      { column: 'user_id', operator: 'eq', value: userId },
      ...inTenant,
    ],
    returning: [],
  });
};
