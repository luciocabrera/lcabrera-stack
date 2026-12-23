import type { ExecutorOptions } from '../db/db.types.ts';
import type { Permission } from './permissions.types.ts';

import { withTransaction } from '../db/with-transaction.util.ts';
import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { PERMISSIONS_TABLE } from './permissions.constants.ts';
import { writePermissions } from './write-permissions.util.ts';

type SyncPermissionsArgs = ExecutorOptions & {
  readonly permissions: readonly Permission[];
  readonly schema: string;
};

export const syncPermissions = async ({
  permissions,
  schema,
  tx,
}: SyncPermissionsArgs) => {
  const target = toSessionTarget({ schema, table: PERMISSIONS_TABLE });

  return tx === undefined
    ? withTransaction({
        run: (client) => writePermissions({ permissions, target, tx: client }),
      })
    : writePermissions({ permissions, target, tx });
};
