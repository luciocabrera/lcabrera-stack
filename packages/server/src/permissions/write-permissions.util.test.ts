import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { definePermissions } from './define-permissions.util.ts';
import { writePermissions } from './write-permissions.util.ts';

const TARGET = '"app"."permissions"';

const ACTOR_SQL = `SELECT set_config('app.actor_id', $1, true), set_config('app.actor_kind', $2, true)`;

const UPSERT_SQL = `INSERT INTO "app"."permissions" AS permission (key, resource, action)
SELECT * FROM unnest($1::text[], $2::text[], $3::text[])
ON CONFLICT (key) DO UPDATE
  SET resource = EXCLUDED.resource, action = EXCLUDED.action, retired_at = NULL
  WHERE (permission.resource, permission.action, permission.retired_at)
    IS DISTINCT FROM (EXCLUDED.resource, EXCLUDED.action, NULL)
RETURNING new.key, old.key IS NULL AS added`;

const RETIRE_SQL = `UPDATE "app"."permissions" SET retired_at = now()
WHERE retired_at IS NULL AND key <> ALL ($1::text[])
RETURNING key`;

const permissions = definePermissions({
  invoices: ['read'],
  project_notes: ['read', 'update'],
});

const query = vi.fn();
const tx = { query } as unknown as TransactionClient;

beforeEach(() => {
  query.mockReset();
  query.mockResolvedValue({ rows: [] });
});

describe('writePermissions', () => {
  it('acts as the system, then upserts the declared keys and retires the rest, on the transaction', async () => {
    await writePermissions({ permissions, target: TARGET, tx });

    expect(query.mock.calls).toEqual([
      [ACTOR_SQL, ['sync_permissions', 'system']],
      [
        UPSERT_SQL,
        [
          ['read_invoices', 'read_project_notes', 'update_project_notes'],
          ['invoices', 'project_notes', 'project_notes'],
          ['read', 'read', 'update'],
        ],
      ],
      [
        RETIRE_SQL,
        [['read_invoices', 'read_project_notes', 'update_project_notes']],
      ],
    ]);
  });

  it('splits the written keys into added and updated, and sorts every list', async () => {
    query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({
        rows: [
          { added: true, key: 'update_project_notes' },
          { added: false, key: 'read_project_notes' },
          { added: true, key: 'read_invoices' },
          { added: false, key: 'read_audit' },
        ],
      })
      .mockResolvedValueOnce({
        rows: [{ key: 'void_invoices' }, { key: 'delete_invoices' }],
      });

    await expect(
      writePermissions({ permissions, target: TARGET, tx }),
    ).resolves.toEqual({
      added: ['read_invoices', 'update_project_notes'],
      retired: ['delete_invoices', 'void_invoices'],
      updated: ['read_audit', 'read_project_notes'],
    });
  });

  it('reports nothing when the database wrote nothing', async () => {
    await expect(
      writePermissions({ permissions, target: TARGET, tx }),
    ).resolves.toEqual({ added: [], retired: [], updated: [] });
  });

  it('retires every key when none is declared', async () => {
    await writePermissions({ permissions: [], target: TARGET, tx });

    expect(query.mock.calls[2]).toEqual([RETIRE_SQL, [[]]]);
  });
});
