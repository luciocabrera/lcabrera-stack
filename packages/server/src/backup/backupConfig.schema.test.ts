import { describe, expect, it } from 'vite-plus/test';

import { backupConfigSchema } from './backupConfig.schema.ts';

describe('backupConfigSchema', () => {
  it('reads the least configuration and the most', () => {
    expect(
      backupConfigSchema.parse({
        connection: { database: 'APP_DB' },
        directory: 'backups',
      }),
    ).toEqual({ connection: { database: 'APP_DB' }, directory: 'backups' });

    const full = {
      confirmationWord: 'restore',
      connection: {
        database: 'D',
        host: 'H',
        password: 'P',
        port: 'O',
        user: 'U',
      },
      directory: 'backups',
      dumpFlags: ['--no-owner'],
      folders: [{ name: 'uploads', path: 'uploads' }],
      hooks: {
        afterBackup: ['a'],
        afterRestore: ['b', 'c'],
        beforeBackup: ['d'],
        beforeRestore: ['e'],
      },
      retention: { maxAgeDays: 30 },
      runner: { composeFile: 'compose.yaml', kind: 'compose', service: 'db' },
      schemas: ['public'],
    };

    expect(backupConfigSchema.parse(full)).toEqual(full);
    expect(
      backupConfigSchema.parse({ ...full, retention: { count: 2 } }).retention,
    ).toEqual({ count: 2 });
    expect(
      backupConfigSchema.parse({
        ...full,
        runner: { binDirectory: 'bin', kind: 'local' },
      }).runner,
    ).toEqual({ binDirectory: 'bin', kind: 'local' });
  });

  it.each([
    { label: 'an unknown key', overrides: { extra: true } },
    { label: 'an empty directory', overrides: { directory: '' } },
    { label: 'an empty hook', overrides: { hooks: { afterRestore: [] } } },
    {
      label: 'a hook with an empty word',
      overrides: { hooks: { afterRestore: [''] } },
    },
    {
      label: 'an empty folder path',
      overrides: { folders: [{ name: 'a', path: '' }] },
    },
    { label: 'an unknown runner', overrides: { runner: { kind: 'ssh' } } },
    {
      label: 'an empty program folder',
      overrides: { runner: { binDirectory: '', kind: 'local' } },
    },
    {
      label: 'an empty Compose file',
      overrides: {
        runner: { composeFile: '', kind: 'compose', service: 'db' },
      },
    },
    {
      label: 'two retentions',
      overrides: { retention: { count: 1, maxAgeDays: 1 } },
    },
    {
      label: 'a connection key it does not know',
      overrides: { connection: { database: 'D', url: 'U' } },
    },
  ])('refuses $label', ({ overrides }) => {
    expect(
      backupConfigSchema.safeParse({
        connection: { database: 'APP_DB' },
        directory: 'backups',
        ...overrides,
      }).success,
    ).toBe(false);
  });
});
