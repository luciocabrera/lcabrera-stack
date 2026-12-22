import { describe, expect, it, vi } from 'vite-plus/test';

import {
  COMPLETE_DUMP,
  createFakeBackupDependencies,
} from '../testing/fakeBackupDependencies.service.ts';
import { BACKUP_USAGE } from './backup.constants.ts';
import { runBackupCli } from './runBackupCli.service.ts';

const OLD = '2026-12-18T00-00-00-000Z';

const config = {
  connection: { database: 'APP_DB' },
  directory: 'backups',
  folders: [{ name: 'uploads', path: 'uploads' }],
  hooks: { afterRestore: ['migrate', '--latest'] },
};

const setup = (text: string = JSON.stringify(config)) => {
  const fake = createFakeBackupDependencies({ env: { APP_DB: 'shop' } });
  const output: string[] = [];
  const errors: string[] = [];

  fake.writeFile({ path: '/srv/app/backup.config.json', text: text });
  fake.writeFile({
    path: `/srv/app/backups/${OLD}/database.sql`,
    text: COMPLETE_DUMP,
  });

  return {
    errors,
    fake,
    output,
    run: ({
      argv,
      confirm = async () => 'restore',
    }: {
      readonly argv: readonly string[];
      readonly confirm?: () => Promise<string>;
    }) =>
      runBackupCli({
        argv,
        confirm,
        cwd: '/srv/app',
        dependencies: fake.dependencies,
        write: (line) => {
          output.push(line);
        },
        writeError: (line) => {
          errors.push(line);
        },
      }),
  };
};

describe('runBackupCli', () => {
  it('prints the usage for --help', async () => {
    const cli = setup();

    await expect(cli.run({ argv: ['--help'] })).resolves.toBe(0);
    expect(cli.output).toEqual([BACKUP_USAGE]);
    expect(cli.output[0]).toMatch(
      /^Usage: lcabrera-backup <command> \[options\]\n[\s\S]*\n {2}restore \[name\] {4}[\s\S]*\n {2}-y, --yes {12}/,
    );
    expect(cli.errors).toEqual([]);
  });

  it('prints the problem and the usage for a command line it cannot read', async () => {
    const cli = setup();

    await expect(cli.run({ argv: ['delete'] })).resolves.toBe(2);
    expect(cli.errors).toEqual([
      `Unknown command "delete".\n\n${BACKUP_USAGE}`,
    ]);
    expect(cli.output).toEqual([]);
  });

  it('refuses a configuration outside the working folder, before reading anything', async () => {
    const cli = setup();

    await expect(
      cli.run({ argv: ['list', '-c', '../other/backup.json'] }),
    ).resolves.toBe(2);
    expect(cli.errors).toEqual([
      `--config must name a file inside /srv/app; it is "../other/backup.json".\n\n${BACKUP_USAGE}`,
    ]);
    expect(cli.fake.events).toEqual([]);
  });

  it('reads the configuration in the working folder and resolves its paths there', async () => {
    const cli = setup();
    const later = '2026-12-19T00-00-00-000Z';

    cli.fake.writeFile({
      path: `/srv/app/backups/${later}/database.sql`,
      text: COMPLETE_DUMP,
    });

    await expect(cli.run({ argv: ['list'] })).resolves.toBe(0);
    expect(cli.output).toEqual([`${OLD}\n${later}\n`]);
  });

  it('reads the configuration it is pointed at, relative to the working folder', async () => {
    const cli = setup();

    cli.fake.writeFile({
      path: '/srv/app/ops/backup.json',
      text: JSON.stringify({ ...config, directory: '../backups' }),
    });

    await expect(
      cli.run({ argv: ['list', '--config', 'ops/backup.json'] }),
    ).resolves.toBe(0);
    expect(cli.output).toEqual([`${OLD}\n`]);
  });

  it('restores with the configured hook after the database, in the configuration folder', async () => {
    const cli = setup();
    const confirm = vi.fn(async () => 'restore');

    await expect(cli.run({ argv: ['restore', OLD], confirm })).resolves.toBe(0);
    expect(confirm).toHaveBeenCalledOnce();
    expect(cli.fake.runs.map(({ command, cwd }) => ({ command, cwd }))).toEqual(
      [
        { command: 'pg_dump', cwd: undefined },
        { command: 'psql', cwd: undefined },
        { command: 'migrate', cwd: '/srv/app' },
      ],
    );
    expect(cli.output).toEqual([
      `Restored ${OLD}. The state it replaced is saved as 2026-12-20T16-30-05-123Z.\n`,
    ]);
  });

  it('restores without asking for --yes', async () => {
    const cli = setup();
    const confirm = vi.fn(async () => 'no');

    await expect(
      cli.run({ argv: ['restore', OLD, '--yes'], confirm }),
    ).resolves.toBe(0);
    expect(confirm).not.toHaveBeenCalled();
  });

  it('fails a restore that was not confirmed', async () => {
    const cli = setup();

    await expect(
      cli.run({ argv: ['restore', OLD], confirm: async () => 'no' }),
    ).resolves.toBe(1);
    expect(cli.output).toEqual(['Nothing was changed.\n']);
  });

  it('fails, naming the configuration, when it is missing, not JSON or not valid', async () => {
    const missing = setup();

    await expect(
      missing.run({ argv: ['list', '-c', 'nowhere.json'] }),
    ).resolves.toBe(1);
    expect(missing.errors).toEqual([
      "ENOENT: no such file or directory, '/srv/app/nowhere.json'\n",
    ]);

    const broken = setup('{');

    await expect(broken.run({ argv: ['list'] })).resolves.toBe(1);
    expect(broken.errors[0]).toMatch(
      /^\/srv\/app\/backup\.config\.json is not valid JSON: /,
    );

    const invalid = setup('{}');

    await expect(invalid.run({ argv: ['list'] })).resolves.toBe(1);
    expect(invalid.errors[0]).toMatch(
      /^\/srv\/app\/backup\.config\.json is not a valid backup configuration:\n/,
    );
  });

  it('fails with the message of an error in the command', async () => {
    const cli = setup();

    await expect(cli.run({ argv: ['restore', 'nope'] })).resolves.toBe(1);
    expect(cli.errors).toEqual(['There is no backup named "nope".\n']);
  });
});
