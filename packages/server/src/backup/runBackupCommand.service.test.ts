import { describe, expect, it } from 'vite-plus/test';

import type { BackupOptions } from './backup.types.ts';

import {
  COMPLETE_DUMP,
  createFakeBackupDependencies,
} from '../testing/fakeBackupDependencies.service.ts';
import { runBackupCommand } from './runBackupCommand.service.ts';

const OLD = '2026-12-18T00-00-00-000Z';
const NEW = '2026-12-20T16-30-05-123Z';

const options: BackupOptions = {
  connection: { database: 'APP_DB' },
  directory: '/b',
  retention: { count: 1 },
};

const seed = () => {
  const fake = createFakeBackupDependencies({ env: { APP_DB: 'shop' } });

  fake.writeFile({ path: `/b/${OLD}/database.sql`, text: COMPLETE_DUMP });

  return fake;
};

const run = ({
  command,
  confirm = async () => 'restore',
  fake = seed(),
  isConfirmed = false,
  name,
  overrides = {},
}: {
  readonly command: 'create' | 'list' | 'prune' | 'restore';
  readonly confirm?: () => Promise<string>;
  readonly fake?: ReturnType<typeof seed>;
  readonly isConfirmed?: boolean;
  readonly name?: string;
  readonly overrides?: Partial<BackupOptions>;
}) =>
  runBackupCommand({
    command,
    confirm,
    dependencies: fake.dependencies,
    isConfirmed,
    name,
    options: { ...options, ...overrides },
  });

describe('runBackupCommand', () => {
  it('creates a backup and says what it pruned', async () => {
    await expect(run({ command: 'create' })).resolves.toEqual({
      exitCode: 0,
      lines: [`Saved ${NEW}.`, `Removed ${OLD}.`],
    });
  });

  it('prunes', async () => {
    const fake = seed();

    fake.writeFile({ path: `/b/${NEW}/database.sql`, text: COMPLETE_DUMP });

    await expect(run({ command: 'prune', fake })).resolves.toEqual({
      exitCode: 0,
      lines: [`Removed ${OLD}.`],
    });
  });

  it('lists the backups, or says there are none', async () => {
    await expect(run({ command: 'list' })).resolves.toEqual({
      exitCode: 0,
      lines: [OLD],
    });
    await expect(
      run({ command: 'list', fake: createFakeBackupDependencies() }),
    ).resolves.toEqual({ exitCode: 0, lines: ['There are no backups in /b.'] });
  });

  it('lists the backups for a restore with no name, and restores nothing', async () => {
    const fake = seed();

    await expect(run({ command: 'restore', fake })).resolves.toEqual({
      exitCode: 0,
      lines: [OLD, 'Name the one to restore: lcabrera-backup restore <name>'],
    });
    expect(fake.runs).toEqual([]);
  });

  it('lists the backups, not a restore, even with a name', async () => {
    const fake = seed();

    await expect(run({ command: 'list', fake, name: OLD })).resolves.toEqual({
      exitCode: 0,
      lines: [OLD],
    });
    expect(fake.runs).toEqual([]);
  });

  it('restores and names the backup of the state it replaced', async () => {
    await expect(
      run({
        command: 'restore',
        name: OLD,
        overrides: { retention: undefined },
      }),
    ).resolves.toEqual({
      exitCode: 0,
      lines: [`Restored ${OLD}. The state it replaced is saved as ${NEW}.`],
    });
  });

  it('fails a restore the person did not confirm', async () => {
    const fake = seed();

    await expect(
      run({ command: 'restore', confirm: async () => 'no', fake, name: OLD }),
    ).resolves.toEqual({ exitCode: 1, lines: ['Nothing was changed.'] });
    expect(fake.runs).toEqual([]);
  });

  it('passes isConfirmed on to the restore', async () => {
    await expect(
      run({
        command: 'restore',
        confirm: async () => 'no',
        isConfirmed: true,
        name: OLD,
      }),
    ).resolves.toMatchObject({ exitCode: 0 });
  });
});
