import type { TransactionClient } from '../db/db.types.ts';

import { runQuery } from '../db/run-query.util.ts';

type CreateSecondTenantArgs = {
  readonly target: string;
  readonly tx: TransactionClient;
};

export const createSecondTenant = async ({
  target,
  tx,
}: CreateSecondTenantArgs) => {
  const { rows } = await runQuery<{ readonly id: string }>({
    text: `INSERT INTO ${target} (id, key, name) SELECT id, 'tenant-isolation-' || id::text, 'Tenant isolation check' FROM (SELECT uuidv7() AS id) AS created RETURNING id::text AS id`,
    tx,
    values: [],
  });
  const [row] = rows;

  if (row === undefined) {
    throw new Error(`${target} returned no row for the second tenant.`);
  }

  return row.id;
};
