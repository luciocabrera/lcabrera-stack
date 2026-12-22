import { describe, expect, it, vi } from 'vite-plus/test';

import type { BackupOptions } from './backup.types.ts';

import {
  COMPLETE_DUMP,
  createFakeBackupDependencies,
} from '../testing/fakeBackupDependencies.service.ts';
import { BackupNotFoundError } from './backup-not-found.error.ts';
import { IncompleteDumpError } from './incomplete-dump.error.ts';
import { restoreBackup } from './restoreBackup.service.ts';

const SAVED = '2026-12-20T16-30-05-123Z';
const TARGET = '2026-12-18T00-00-00-000Z';

const options: BackupOptions = {
  connection: { database: 'APP_DB' },
  directory: '/b',
  folders: [{ name: 'uploads', path: '/app/uploads' }],
};

const seed = (
  overrides?: Parameters<typeof createFakeBackupDependencies>[0],
) => {
  const fake = createFakeBackupDependencies({
    env: { APP_DB: 'shop' },
    ...overrides,
  });

  fake.writeFile({
    path: `/b/${TARGET}/database.sql`,
    text: `-- target\n${COMPLETE_DUMP}`,
  });
  fake.writeFile({ path: `/b/${TARGET}/folders/uploads/old.png`, text: 'old' });
  fake.writeFile({ path: '/app/uploads/new.png', text: 'new' });

  return fake;
};

describe('restoreBackup', () => {
  it('changes nothing when the answer is not the confirmation word', async () => {
    const fake = seed();
    const confirm = vi.fn(async () => 'yes');
    const before = fake.paths();

    await expect(
      restoreBackup({
        confirm,
        dependencies: fake.dependencies,
        name: TARGET,
        options,
      }),
    ).resolves.toEqual({ status: 'cancelled' });
    expect(confirm).toHaveBeenCalledWith({ name: TARGET, word: 'restore' });
    expect(fake.events).toEqual([]);
    expect(fake.runs).toEqual([]);
    expect(fake.paths()).toEqual(before);
  });

  it('asks for the configured word', async () => {
    const fake = seed();
    const confirm = vi.fn(async () => 'restore');

    await expect(
      restoreBackup({
        confirm,
        dependencies: fake.dependencies,
        name: TARGET,
        options: { ...options, confirmationWord: 'overwrite' },
      }),
    ).resolves.toEqual({ status: 'cancelled' });
    expect(confirm).toHaveBeenCalledWith({ name: TARGET, word: 'overwrite' });
  });

  it('saves the current state before it overwrites anything, then restores the folders and then the database', async () => {
    const fake = seed();

    await expect(
      restoreBackup({
        confirm: async () => '  restore\n',
        dependencies: fake.dependencies,
        name: TARGET,
        options,
      }),
    ).resolves.toEqual({ savedAs: SAVED, status: 'restored' });

    expect(fake.events).toEqual([
      `mkdir /b/${SAVED}.partial`,
      'run pg_dump --no-password',
      `copy /app/uploads -> /b/${SAVED}.partial/folders/uploads`,
      `rename /b/${SAVED}.partial -> /b/${SAVED}`,
      'remove /app/uploads',
      `copy /b/${TARGET}/folders/uploads -> /app/uploads`,
      "run psql --no-password --no-psqlrc --quiet --single-transaction --set=ON_ERROR_STOP=1 --command=DROP SCHEMA IF EXISTS public CASCADE --command=CREATE SCHEMA public AUTHORIZATION pg_database_owner --command=GRANT USAGE ON SCHEMA public TO PUBLIC --command=COMMENT ON SCHEMA public IS 'standard public schema' --file=-",
    ]);
    expect(fake.runs[1]).toMatchObject({
      command: 'psql',
      env: { PGDATABASE: 'shop' },
      stdinFile: `/b/${TARGET}/database.sql`,
    });
    expect(fake.readFile(`/b/${SAVED}/folders/uploads/new.png`)).toBe('new');
    expect(fake.readFile('/app/uploads/old.png')).toBe('old');
    expect(fake.paths()).not.toContain('/app/uploads/new.png');
  });

  it('skips the question with isConfirmed and empties the schemas it is given', async () => {
    const fake = seed();
    const confirm = vi.fn(async () => '');

    await restoreBackup({
      confirm,
      dependencies: fake.dependencies,
      isConfirmed: true,
      name: TARGET,
      options: { ...options, runner: { kind: 'local' }, schemas: ['app'] },
    });

    expect(confirm).not.toHaveBeenCalled();
    expect(fake.runs[1]?.args).toContain(
      '--command=DROP SCHEMA IF EXISTS "app" CASCADE',
    );
    expect(fake.runs[1]?.args).not.toContain(
      '--command=DROP SCHEMA IF EXISTS public CASCADE',
    );
  });

  it('keeps the backup it restores from the pruning of the one it saves', async () => {
    const fake = seed();

    await restoreBackup({
      confirm: async () => 'restore',
      dependencies: fake.dependencies,
      name: TARGET,
      options: { ...options, retention: { count: 1 } },
    });

    expect(fake.paths()).toContain(`/b/${TARGET}/database.sql`);
  });

  it('runs the restore hooks around the restore with both names', async () => {
    const order: string[] = [];
    const fake = seed({
      onRun: ({ call, writeFile }) => {
        order.push(call.command);
        if (call.stdoutFile !== undefined) {
          writeFile({ path: call.stdoutFile, text: COMPLETE_DUMP });
        }
      },
    });
    const hook = (step: string) =>
      vi.fn(() => {
        order.push(step);
      });
    const beforeRestore = hook('beforeRestore');
    const afterRestore = hook('afterRestore');

    await restoreBackup({
      confirm: async () => 'restore',
      dependencies: fake.dependencies,
      name: TARGET,
      options: {
        ...options,
        hooks: {
          afterBackup: hook('afterBackup'),
          afterRestore,
          beforeBackup: hook('beforeBackup'),
          beforeRestore,
        },
      },
    });

    expect(order).toEqual([
      'beforeBackup',
      'pg_dump',
      'afterBackup',
      'beforeRestore',
      'psql',
      'afterRestore',
    ]);
    expect(beforeRestore).toHaveBeenCalledWith({
      name: TARGET,
      savedAs: SAVED,
    });
    expect(afterRestore).toHaveBeenCalledWith({ name: TARGET, savedAs: SAVED });
  });

  it('refuses a name that is not a backup, before it asks', async () => {
    const fake = seed();
    const confirm = vi.fn(async () => 'restore');

    await expect(
      restoreBackup({
        confirm,
        dependencies: fake.dependencies,
        name: '../etc',
        options,
      }),
    ).rejects.toThrow(
      new BackupNotFoundError({ available: [TARGET], name: '../etc' }),
    );
    expect(confirm).not.toHaveBeenCalled();
  });

  it('refuses a backup whose dump is not whole, before it asks', async () => {
    const fake = seed();
    const confirm = vi.fn(async () => 'restore');

    fake.writeFile({
      path: `/b/${TARGET}/database.sql`,
      text: 'CREATE TABLE t (',
    });

    await expect(
      restoreBackup({
        confirm,
        dependencies: fake.dependencies,
        name: TARGET,
        options,
      }),
    ).rejects.toThrow(IncompleteDumpError);
    expect(confirm).not.toHaveBeenCalled();
    expect(fake.events).toEqual([]);
  });

  it('refuses an unset connection variable before it asks', async () => {
    const fake = seed();
    const confirm = vi.fn(async () => 'restore');

    await expect(
      restoreBackup({
        confirm,
        dependencies: fake.dependencies,
        name: TARGET,
        options: { ...options, connection: { database: 'OTHER_DB' } },
      }),
    ).rejects.toThrow('Set OTHER_DB');
    expect(confirm).not.toHaveBeenCalled();
  });

  it('refuses invalid options before it reads anything', async () => {
    const fake = seed();

    await expect(
      restoreBackup({
        confirm: async () => 'restore',
        dependencies: fake.dependencies,
        name: TARGET,
        options: { ...options, schemas: [] },
      }),
    ).rejects.toThrow('schemas must name at least one schema.');
  });

  it('stops before the database when the current state cannot be saved', async () => {
    const fake = seed({
      onRun: ({ call, writeFile }) => {
        if (call.stdoutFile !== undefined) {
          writeFile({ path: call.stdoutFile, text: 'truncated' });
        }
      },
    });

    await expect(
      restoreBackup({
        confirm: async () => 'restore',
        dependencies: fake.dependencies,
        name: TARGET,
        options,
      }),
    ).rejects.toThrow(IncompleteDumpError);
    expect(fake.runs.map(({ command }) => command)).toEqual(['pg_dump']);
    expect(fake.readFile('/app/uploads/new.png')).toBe('new');
  });
});
