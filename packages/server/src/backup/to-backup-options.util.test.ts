import { describe, expect, it, vi } from 'vite-plus/test';

import type { RunProcess } from './backup.types.ts';

import { toBackupOptions } from './to-backup-options.util.ts';

describe('toBackupOptions', () => {
  it('resolves every path against the configuration folder', () => {
    const options = toBackupOptions({
      config: {
        connection: { database: 'APP_DB' },
        directory: 'backups',
        folders: [{ name: 'uploads', path: './public/uploads' }],
        runner: { binDirectory: 'pg', kind: 'local' },
      },
      directory: '/srv/app',
      runProcess: vi.fn(async () => {}),
    });

    expect(options).toMatchObject({
      connection: { database: 'APP_DB' },
      directory: '/srv/app/backups',
      folders: [{ name: 'uploads', path: '/srv/app/public/uploads' }],
      runner: { binDirectory: '/srv/app/pg', kind: 'local' },
    });
  });

  it('keeps the other options and leaves the missing ones unset', () => {
    const options = toBackupOptions({
      config: {
        confirmationWord: 'yes-restore',
        connection: { database: 'APP_DB', user: 'APP_USER' },
        directory: '/var/backups',
        dumpFlags: ['--no-owner'],
        retention: { count: 7 },
        schemas: ['public', 'app'],
      },
      directory: '/srv/app',
      runProcess: vi.fn(async () => {}),
    });

    expect(options).toEqual({
      confirmationWord: 'yes-restore',
      connection: { database: 'APP_DB', user: 'APP_USER' },
      directory: '/var/backups',
      dumpFlags: ['--no-owner'],
      folders: undefined,
      hooks: {
        afterBackup: undefined,
        afterRestore: undefined,
        beforeBackup: undefined,
        beforeRestore: undefined,
      },
      retention: { count: 7 },
      runner: undefined,
      schemas: ['public', 'app'],
    });
  });

  it('turns each hook command into a run in the configuration folder', async () => {
    const runProcess = vi.fn<RunProcess>(async () => {});
    const { hooks } = toBackupOptions({
      config: {
        connection: { database: 'APP_DB' },
        directory: 'backups',
        hooks: {
          afterBackup: ['after-backup'],
          afterRestore: ['after-restore', '--all'],
          beforeBackup: ['before-backup'],
          beforeRestore: ['before-restore'],
        },
      },
      directory: '/srv/app',
      runProcess,
    });

    await hooks.beforeBackup?.();
    await hooks.afterBackup?.({ name: 'n' });
    await hooks.beforeRestore?.({ name: 'n', savedAs: 's' });
    await hooks.afterRestore?.({ name: 'n', savedAs: 's' });

    expect(runProcess.mock.calls.map(([call]) => call)).toEqual([
      { args: [], command: 'before-backup', cwd: '/srv/app', env: {} },
      {
        args: [],
        command: 'after-backup',
        cwd: '/srv/app',
        env: { BACKUP_NAME: 'n' },
      },
      {
        args: [],
        command: 'before-restore',
        cwd: '/srv/app',
        env: { BACKUP_NAME: 'n', BACKUP_SAVED_AS: 's' },
      },
      {
        args: ['--all'],
        command: 'after-restore',
        cwd: '/srv/app',
        env: { BACKUP_NAME: 'n', BACKUP_SAVED_AS: 's' },
      },
    ]);
  });
});
