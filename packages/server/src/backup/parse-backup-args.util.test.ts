import { describe, expect, it } from 'vite-plus/test';

import { parseBackupArgs } from './parse-backup-args.util.ts';

describe('parseBackupArgs', () => {
  it('reads a command with the default configuration', () => {
    expect(parseBackupArgs(['create'])).toEqual({
      command: 'create',
      configPath: 'backup.config.json',
      isConfirmed: false,
      kind: 'run',
      name: undefined,
    });
  });

  it('reads a restore with its name, its configuration and --yes', () => {
    expect(
      parseBackupArgs([
        'restore',
        '2026-12-20T16-30-05-123Z',
        '--config',
        'ops/backup.json',
        '--yes',
      ]),
    ).toEqual({
      command: 'restore',
      configPath: 'ops/backup.json',
      isConfirmed: true,
      kind: 'run',
      name: '2026-12-20T16-30-05-123Z',
    });
    expect(parseBackupArgs(['restore', '-y', '-c', 'b.json'])).toMatchObject({
      configPath: 'b.json',
      isConfirmed: true,
      name: undefined,
    });
  });

  it('asks for help before anything else', () => {
    expect(parseBackupArgs(['--help'])).toEqual({ kind: 'help' });
    expect(parseBackupArgs(['nonsense', '-h'])).toEqual({ kind: 'help' });
  });

  it('refuses no command and an unknown one', () => {
    expect(() => parseBackupArgs([])).toThrow(new TypeError('Name a command.'));
    expect(() => parseBackupArgs(['delete'])).toThrow(
      new TypeError('Unknown command "delete".'),
    );
  });

  it('refuses a name after a command that takes none, and a second name', () => {
    expect(() => parseBackupArgs(['create', 'x'])).toThrow(
      new TypeError('create takes no further arguments.'),
    );
    expect(() => parseBackupArgs(['restore', 'a', 'b'])).toThrow(
      new TypeError('restore takes no further arguments.'),
    );
  });

  it('refuses an unknown option', () => {
    expect(() => parseBackupArgs(['create', '--force'])).toThrow(
      expect.objectContaining({ code: 'ERR_PARSE_ARGS_UNKNOWN_OPTION' }),
    );
  });
});
