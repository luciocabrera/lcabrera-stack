import { describe, expect, it, vi } from 'vite-plus/test';

import type { BackupOptions } from './backup.types.ts';

import {
  COMPLETE_DUMP,
  createFakeBackupDependencies,
} from '../testing/fakeBackupDependencies.service.ts';
import { createBackup } from './createBackup.service.ts';
import { IncompleteDumpError } from './incomplete-dump.error.ts';
import { ProcessFailedError } from './process-failed.error.ts';

const NAME = '2026-12-20T16-30-05-123Z';

const options: BackupOptions = {
  connection: { database: 'APP_DB', password: 'APP_PASSWORD' },
  directory: '/b',
  folders: [{ name: 'uploads', path: '/app/uploads' }],
};

const env = { APP_DB: 'shop', APP_PASSWORD: 's3cret' };

describe('createBackup', () => {
  it('dumps the database into a folder named by the UTC time, then copies the folders', async () => {
    const fake = createFakeBackupDependencies({ env });

    fake.writeFile({ path: '/app/uploads/a.png', text: 'png' });

    await expect(
      createBackup({ dependencies: fake.dependencies, options }),
    ).resolves.toEqual({ name: NAME, removed: [] });

    expect(fake.runs).toEqual([
      {
        args: ['--no-password'],
        command: 'pg_dump',
        env: { PGDATABASE: 'shop', PGPASSWORD: 's3cret' },
        stdoutFile: `/b/${NAME}.partial/database.sql`,
      },
    ]);
    expect(fake.events).toEqual([
      `mkdir /b/${NAME}.partial`,
      'run pg_dump --no-password',
      `copy /app/uploads -> /b/${NAME}.partial/folders/uploads`,
      `rename /b/${NAME}.partial -> /b/${NAME}`,
    ]);
    expect(fake.readFile(`/b/${NAME}/database.sql`)).toBe(COMPLETE_DUMP);
    expect(fake.readFile(`/b/${NAME}/folders/uploads/a.png`)).toBe('png');
  });

  it('passes the dump flags and the runner on to pg_dump', async () => {
    const fake = createFakeBackupDependencies({ env });

    await createBackup({
      dependencies: fake.dependencies,
      options: {
        ...options,
        dumpFlags: ['--no-owner', '--exclude-table-data=sessions'],
        folders: [],
        runner: { kind: 'compose', service: 'db' },
      },
    });

    expect(fake.runs[0]).toMatchObject({
      args: [
        'compose',
        'exec',
        '-T',
        '--env',
        'PGDATABASE',
        '--env',
        'PGPASSWORD',
        'db',
        'pg_dump',
        '--no-password',
        '--no-owner',
        '--exclude-table-data=sessions',
      ],
      command: 'docker',
    });
  });

  it('rejects a dump without the completion line and removes its folder', async () => {
    const fake = createFakeBackupDependencies({
      env,
      onRun: ({ call, writeFile }) => {
        writeFile({ path: String(call.stdoutFile), text: 'CREATE TABLE t (' });
      },
    });

    fake.writeFile({ path: '/app/uploads/a.png', text: 'png' });

    await expect(
      createBackup({ dependencies: fake.dependencies, options }),
    ).rejects.toThrow(
      new IncompleteDumpError({ path: `/b/${NAME}.partial/database.sql` }),
    );
    expect(fake.events.at(-1)).toBe(`remove /b/${NAME}.partial`);
    expect(fake.paths().filter((path) => path.startsWith('/b/'))).toEqual([]);
  });

  it('removes the folder when pg_dump fails, and passes the failure on', async () => {
    const failure = new ProcessFailedError({
      command: 'pg_dump',
      exitCode: 1,
      signal: null,
    });
    const fake = createFakeBackupDependencies({
      env,
      onRun: () => {
        throw failure;
      },
    });

    await expect(
      createBackup({ dependencies: fake.dependencies, options }),
    ).rejects.toBe(failure);
    expect(fake.paths().filter((path) => path.startsWith('/b/'))).toEqual([]);
  });

  it('prunes after the backup is in place and never removes the one just made', async () => {
    const fake = createFakeBackupDependencies({
      env,
      now: () => new Date('2026-12-20T16:30:05.123Z'),
    });

    fake.writeFile({
      path: '/b/2026-12-18T00-00-00-000Z/database.sql',
      text: COMPLETE_DUMP,
    });
    fake.writeFile({
      path: '/b/2026-12-19T00-00-00-000Z/database.sql',
      text: COMPLETE_DUMP,
    });

    const created = await createBackup({
      dependencies: fake.dependencies,
      options: { ...options, folders: [], retention: { count: 1 } },
    });

    expect(created).toEqual({
      name: NAME,
      removed: ['2026-12-18T00-00-00-000Z', '2026-12-19T00-00-00-000Z'],
    });
    expect(fake.events.slice(-3)).toEqual([
      `rename /b/${NAME}.partial -> /b/${NAME}`,
      'remove /b/2026-12-18T00-00-00-000Z',
      'remove /b/2026-12-19T00-00-00-000Z',
    ]);
  });

  it('keeps the new backup even when an age prunes everything else', async () => {
    const fake = createFakeBackupDependencies({
      env,
      now: () => new Date('2026-12-20T16:30:05.123Z'),
    });

    fake.writeFile({
      path: '/b/2026-01-01T00-00-00-000Z/database.sql',
      text: COMPLETE_DUMP,
    });

    await expect(
      createBackup({
        dependencies: fake.dependencies,
        options: { ...options, folders: [], retention: { maxAgeDays: 1 } },
      }),
    ).resolves.toEqual({ name: NAME, removed: ['2026-01-01T00-00-00-000Z'] });
    expect(fake.paths()).toContain(`/b/${NAME}/database.sql`);
  });

  it('keeps the protected names it is given', async () => {
    const fake = createFakeBackupDependencies({ env });

    fake.writeFile({
      path: '/b/2026-12-18T00-00-00-000Z/database.sql',
      text: COMPLETE_DUMP,
    });

    await expect(
      createBackup({
        dependencies: fake.dependencies,
        options: { ...options, folders: [], retention: { count: 1 } },
        protectedNames: ['2026-12-18T00-00-00-000Z'],
      }),
    ).resolves.toEqual({ name: NAME, removed: [] });
  });

  it('runs the hooks before the dump and after the pruning', async () => {
    const order: string[] = [];
    const fake = createFakeBackupDependencies({
      env,
      onRun: ({ call, writeFile }) => {
        order.push('dump');
        writeFile({ path: String(call.stdoutFile), text: COMPLETE_DUMP });
      },
    });
    const afterBackup = vi.fn(() => {
      order.push('after');
    });

    await createBackup({
      dependencies: fake.dependencies,
      options: {
        ...options,
        hooks: {
          afterBackup,
          beforeBackup: () => {
            order.push('before');
          },
        },
      },
    });

    expect(order).toEqual(['before', 'dump', 'after']);
    expect(afterBackup).toHaveBeenCalledWith({ name: NAME });
  });

  it('refuses invalid options and an unset variable before it touches anything', async () => {
    const fake = createFakeBackupDependencies({ env: {} });
    const beforeBackup = vi.fn();

    await expect(
      createBackup({
        dependencies: fake.dependencies,
        options: { ...options, directory: 'relative' },
      }),
    ).rejects.toThrow(TypeError);
    await expect(
      createBackup({
        dependencies: fake.dependencies,
        options: { ...options, hooks: { beforeBackup } },
      }),
    ).rejects.toThrow('Set APP_DB');
    expect(beforeBackup).not.toHaveBeenCalled();
    expect(fake.events).toEqual([]);
  });
});
