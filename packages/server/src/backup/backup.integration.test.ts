/**
 * A backup and a restore against a real Postgres, with the real pg_dump and psql: whether
 * a dump reads back in, and whether a refused restore leaves the data alone, are claims a
 * fake runner reports green on whether or not they hold. SERVER_TEST_DATABASE_URL names
 * any database on a scratch server, with a user that may create databases, and pg_dump
 * and psql of the server's major version must be on PATH. The suite creates a database
 * of its own and drops it afterwards. Unset, it skips locally and fails under CI.
 */

import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeEach, describe, expect, it } from 'vite-plus/test';

import type { BackupOptions } from './backup.types.ts';

import { getPool } from '../db/get-pool.util.ts';
import {
  DATABASE_URL,
  requireDatabaseUnderCi,
  SUFFIX,
  useScratchDatabase,
} from '../testing/scratchDatabase.service.ts';
import { createBackup } from './createBackup.service.ts';
import { createNodeBackupDependencies } from './createNodeBackupDependencies.service.ts';
import { IncompleteDumpError } from './incomplete-dump.error.ts';
import { listBackups } from './listBackups.service.ts';
import { ProcessFailedError } from './process-failed.error.ts';
import { restoreBackup } from './restoreBackup.service.ts';

requireDatabaseUnderCi('backup');

const FIXTURES = join(import.meta.dirname, '../testing/fixtures/backup');

const ROOT = join(tmpdir(), `server-backup-pg-${SUFFIX}`);

const UPLOADS = join(ROOT, 'uploads');

const options: BackupOptions = {
  connection: {
    database: 'DB_NAME',
    host: 'DB_HOST',
    password: 'DB_PASSWORD',
    port: 'DB_PORT',
    user: 'DB_USER',
  },
  directory: join(ROOT, 'backups'),
  dumpFlags: ['--no-owner'],
  folders: [{ name: 'uploads', path: UPLOADS }],
};

const dependencies = createNodeBackupDependencies();

const { fileSystem } = dependencies;

const readNames = async (path: string) => {
  const names = await fileSystem.listDirectory(path);

  return names.toSorted((left, right) => left.localeCompare(right));
};

const changeState = async () => {
  await getPool().query("INSERT INTO item VALUES ('after')");
  await fileSystem.copyDirectory({
    from: join(FIXTURES, 'later', 'after.txt'),
    to: join(UPLOADS, 'after.txt'),
  });
};

const readItems = async () => {
  const { rows } = await getPool().query<{ readonly name: string }>(
    'SELECT name FROM item ORDER BY name',
  );

  return rows;
};

describe.runIf(DATABASE_URL)('backup and restore against Postgres', () => {
  useScratchDatabase({
    migration: () =>
      "CREATE TABLE item (name text PRIMARY KEY); INSERT INTO item VALUES ('saved');",
    name: `server_backup_${SUFFIX}`,
    owner: `server_backup_owner_${SUFFIX}`,
    roles: [],
  });

  beforeEach(async () => {
    await getPool().query("TRUNCATE item; INSERT INTO item VALUES ('saved')");
    await fileSystem.remove(ROOT);
    await fileSystem.copyDirectory({
      from: join(FIXTURES, 'uploads'),
      to: UPLOADS,
    });
  });

  afterAll(async () => {
    await fileSystem.remove(ROOT);
  });

  it('dumps a whole database next to a copy of the folders', async () => {
    const { name } = await createBackup({ dependencies, options });
    const folder = join(options.directory, name);
    const dump = await fileSystem.readText(join(folder, 'database.sql'));

    expect(dump).toContain('PostgreSQL database dump complete');
    expect(dump).toContain('CREATE TABLE public.item');
    expect(dump).not.toContain('OWNER TO');
    await expect(
      fileSystem.readText(join(folder, 'folders', 'uploads', 'saved.txt')),
    ).resolves.toBe('saved');
  });

  it('leaves no backup behind when pg_dump fails', async () => {
    await expect(
      createBackup({
        dependencies: {
          ...dependencies,
          env: { ...dependencies.env, DB_NAME: `missing_${SUFFIX}` },
        },
        options,
      }),
    ).rejects.toThrow(ProcessFailedError);
    await expect(readNames(options.directory)).resolves.toEqual([]);
  });

  it('changes nothing when the confirmation word is not typed', async () => {
    const { name } = await createBackup({ dependencies, options });

    await changeState();

    await expect(
      restoreBackup({ confirm: async () => 'no', dependencies, name, options }),
    ).resolves.toEqual({ status: 'cancelled' });
    await expect(readItems()).resolves.toEqual([
      { name: 'after' },
      { name: 'saved' },
    ]);
    await expect(listBackups({ dependencies, options })).resolves.toEqual([
      name,
    ]);
  });

  it('saves the current state, then puts the folders and the database back', async () => {
    const { name } = await createBackup({ dependencies, options });

    await changeState();

    const result = await restoreBackup({
      confirm: async () => 'restore',
      dependencies,
      name,
      options,
    });

    if (result.status !== 'restored') {
      throw new Error('the restore did not run');
    }

    await expect(readItems()).resolves.toEqual([{ name: 'saved' }]);
    await expect(readNames(UPLOADS)).resolves.toEqual(['saved.txt']);

    const saved = join(options.directory, result.savedAs);

    await expect(
      fileSystem.readText(join(saved, 'database.sql')),
    ).resolves.toContain('COPY public.item (name) FROM stdin;\nsaved\nafter\n');
    await expect(
      fileSystem.readText(join(saved, 'folders', 'uploads', 'after.txt')),
    ).resolves.toBe('after');
  });

  it('puts the saved state back in turn, so a restore can be undone', async () => {
    const { name } = await createBackup({ dependencies, options });

    await changeState();

    const result = await restoreBackup({
      confirm: async () => 'restore',
      dependencies,
      name,
      options,
    });

    if (result.status !== 'restored') {
      throw new Error('the restore did not run');
    }

    await restoreBackup({
      confirm: async () => 'unused',
      dependencies,
      isConfirmed: true,
      name: result.savedAs,
      options,
    });

    await expect(readItems()).resolves.toEqual([
      { name: 'after' },
      { name: 'saved' },
    ]);
    await expect(readNames(UPLOADS)).resolves.toEqual([
      'after.txt',
      'saved.txt',
    ]);
  });

  it('keeps the configured count after a backup, never the new one', async () => {
    const first = await createBackup({ dependencies, options });
    const second = await createBackup({ dependencies, options });
    const { name, removed } = await createBackup({
      dependencies,
      options: { ...options, retention: { count: 2 } },
    });
    const kept = await listBackups({ dependencies, options });

    expect(removed).toEqual([first.name]);
    expect(kept).toEqual([second.name, name]);
  });

  it('refuses a truncated dump and names it', async () => {
    const { name } = await createBackup({ dependencies, options });
    const dump = join(options.directory, name, 'database.sql');

    await fileSystem.remove(dump);
    await fileSystem.copyDirectory({
      from: join(FIXTURES, 'truncated.sql'),
      to: dump,
    });

    await expect(
      restoreBackup({
        confirm: async () => 'restore',
        dependencies,
        name,
        options,
      }),
    ).rejects.toThrow(new IncompleteDumpError({ path: dump }));
  });
});
