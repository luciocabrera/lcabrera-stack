/**
 * A shop with two audited tables, for the tests that read the change log back: `orders`,
 * whose `pin` is redacted, and `lines`, which name their order.
 */

import type { TransactionClient } from '../db/db.types.ts';

import { toAuditFunctionSql } from '../audit/to-audit-function-sql.util.ts';
import { toAuditLogTableSql } from '../audit/to-audit-log-table-sql.util.ts';
import { toAuditTriggerSql } from '../audit/to-audit-trigger-sql.util.ts';
import { TENANT_ID_COLUMN_SQL } from '../tenancy/tenancy.constants.ts';
import { toAppRoleSql } from '../tenancy/to-app-role-sql.util.ts';
import { toRowSecuritySql } from '../tenancy/to-row-security-sql.util.ts';
import { runAsRole, SUFFIX } from './scratchDatabase.service.ts';

export const SCHEMA = 'shop';

const TENANT = '0198c0de-0000-7000-8000-00000000000a';

type CreateAuditShopArgs = {
  /** Starts the names of the roles, which every database of the server shares. */
  readonly prefix: string;
};

type InShopArgs<TResult> = {
  readonly actor?: string;
  readonly role?: string;
  readonly run: (tx: TransactionClient) => Promise<TResult>;
  readonly settings?: Readonly<Record<string, string>>;
  readonly tenant?: string;
};

type WriteArgs = Omit<InShopArgs<unknown>, 'run'> & {
  readonly statements: readonly string[];
};

export const createAuditShop = ({ prefix }: CreateAuditShopArgs) => {
  const OWNER = `${prefix}_owner_${SUFFIX}`;
  const APP = `${prefix}_app_${SUFFIX}`;

  const migration = () => `CREATE SCHEMA ${SCHEMA} AUTHORIZATION ${OWNER};
SET ROLE ${OWNER};
CREATE TABLE ${SCHEMA}.orders (${TENANT_ID_COLUMN_SQL}, id integer PRIMARY KEY, note text, pin text);
CREATE TABLE ${SCHEMA}.lines (${TENANT_ID_COLUMN_SQL}, id bigint PRIMARY KEY, order_id integer, amount numeric);
${toRowSecuritySql({ schema: SCHEMA, table: 'orders' })}
${toRowSecuritySql({ schema: SCHEMA, table: 'lines' })}
RESET ROLE;
${toAppRoleSql({ owner: OWNER, role: APP, schema: SCHEMA, tables: ['orders', 'lines'] })}
SET ROLE ${OWNER};
${toAuditLogTableSql({ role: APP, schema: SCHEMA })}
${toAuditFunctionSql({ schema: SCHEMA })}
${toAuditTriggerSql({ key: ['id'], redact: ['pin'], schema: SCHEMA, table: 'orders' })}
${toAuditTriggerSql({ key: ['id'], schema: SCHEMA, table: 'lines' })}
RESET ROLE;`;

  const inShop = <TResult>({
    actor = '',
    role = APP,
    run,
    settings = {},
    tenant = TENANT,
  }: InShopArgs<TResult>) =>
    runAsRole({
      role,
      run,
      settings: {
        'app.actor_id': actor,
        'app.actor_kind': 'user',
        'app.tenant_id': tenant,
        ...settings,
      },
    });

  const write = async ({ settings, statements, ...scope }: WriteArgs) => {
    await inShop({
      ...scope,
      run: async (tx) => {
        for (const statement of statements) {
          await tx.query(statement);
        }
      },
      settings: { ...settings, search_path: SCHEMA },
    });
  };

  return { APP, inShop, migration, OWNER, write };
};
