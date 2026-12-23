import type { TransactionClient } from '../db/db.types.ts';
import type { Permission } from './permissions.types.ts';

import { runQuery } from '../db/run-query.util.ts';
import { SYNC_ACTOR } from './permissions.constants.ts';

type WritePermissionsArgs = {
  readonly permissions: readonly Permission[];
  readonly target: string;
  readonly tx: TransactionClient;
};

type WrittenRow = {
  readonly added: boolean;
  readonly key: string;
};

const toSortedKeys = (rows: readonly Pick<WrittenRow, 'key'>[]) =>
  rows
    .map(({ key }) => key)
    .toSorted((left, right) => left.localeCompare(right));

export const writePermissions = async ({
  permissions,
  target,
  tx,
}: WritePermissionsArgs) => {
  const keys = permissions.map(({ key }) => key);

  await runQuery({
    text: `SELECT set_config('app.actor_id', $1, true), set_config('app.actor_kind', $2, true)`,
    tx,
    values: [SYNC_ACTOR.id, SYNC_ACTOR.kind],
  });

  const { rows: written } = await runQuery<WrittenRow>({
    text: `INSERT INTO ${target} AS permission (key, resource, action)
SELECT * FROM unnest($1::text[], $2::text[], $3::text[])
ON CONFLICT (key) DO UPDATE
  SET resource = EXCLUDED.resource, action = EXCLUDED.action, retired_at = NULL
  WHERE (permission.resource, permission.action, permission.retired_at)
    IS DISTINCT FROM (EXCLUDED.resource, EXCLUDED.action, NULL)
RETURNING new.key, old.key IS NULL AS added`,
    tx,
    values: [
      keys,
      permissions.map(({ resource }) => resource),
      permissions.map(({ action }) => action),
    ],
  });

  const { rows: retired } = await runQuery<Pick<WrittenRow, 'key'>>({
    text: `UPDATE ${target} SET retired_at = now()
WHERE retired_at IS NULL AND key <> ALL ($1::text[])
RETURNING key`,
    tx,
    values: [keys],
  });

  return {
    added: toSortedKeys(written.filter(({ added }) => added)),
    retired: toSortedKeys(retired),
    updated: toSortedKeys(written.filter(({ added }) => !added)),
  };
};
