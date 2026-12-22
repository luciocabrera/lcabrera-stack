import { execFile } from 'node:child_process';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { describe, expect, it } from 'vite-plus/test';

import { BACKUP_USAGE } from './backup.constants.ts';

const CLI = join(import.meta.dirname, 'backup.bin.ts');
const FIXTURE = join(import.meta.dirname, '../testing/fixtures/backup/cli');
const NAME = '2026-12-18T00-00-00-000Z';

type CliFailure = {
  readonly code: number;
  readonly stderr: string;
  readonly stdout: string;
};

type RunCliArgs = {
  readonly args: readonly string[];
  readonly input?: string;
};

const run = promisify(execFile);

const runCli = async ({ args, input = '' }: RunCliArgs) => {
  const running = run(process.execPath, [CLI, ...args], {
    cwd: FIXTURE,
    env: { ...process.env, BACKUP_CLI_TEST_DB: 'unused' },
  });

  running.child.stdin?.end(input);

  try {
    const { stderr, stdout } = await running;

    return { code: 0, stderr, stdout };
  } catch (error) {
    const { code, stderr, stdout } = error as CliFailure;

    return { code, stderr, stdout };
  }
};

describe('lcabrera-backup', () => {
  it('prints its usage', async () => {
    await expect(runCli({ args: ['--help'] })).resolves.toEqual({
      code: 0,
      stderr: '',
      stdout: BACKUP_USAGE,
    });
  });

  it('exits 2 on a command line it cannot read', async () => {
    await expect(runCli({ args: ['delete'] })).resolves.toEqual({
      code: 2,
      stderr: `Unknown command "delete".\n\n${BACKUP_USAGE}`,
      stdout: '',
    });
  });

  it('reads the configuration in the folder it runs in, or the one it is given', async () => {
    await expect(runCli({ args: ['list'] })).resolves.toEqual({
      code: 0,
      stderr: '',
      stdout: `${NAME}\n`,
    });
    await expect(
      runCli({ args: ['list', '--config', 'empty.config.json'] }),
    ).resolves.toEqual({
      code: 0,
      stderr: '',
      stdout: `There are no backups in ${join(FIXTURE, 'no-backups')}.\n`,
    });
  });

  it('asks on the terminal before a restore, and changes nothing on another answer', async () => {
    await expect(
      runCli({ args: ['restore', NAME], input: 'no\n' }),
    ).resolves.toEqual({
      code: 1,
      stderr: '',
      stdout: `This replaces the database and the backed-up folders with backup ${NAME}.\nType "restore" to go on: Nothing was changed.\n`,
    });
    await expect(runCli({ args: ['list'] })).resolves.toMatchObject({
      stdout: `${NAME}\n`,
    });
  });
});
