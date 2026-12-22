import { describe, expect, it } from 'vite-plus/test';

import { toPostgresCommand } from './to-postgres-command.util.ts';

const env = { PGDATABASE: 'shop', PGPASSWORD: 's3cret', PGUSER: 'owner' };

describe('toPostgresCommand', () => {
  it('runs the program from PATH', () => {
    expect(
      toPostgresCommand({
        args: ['--no-owner'],
        env,
        program: 'pg_dump',
        runner: { kind: 'local' },
      }),
    ).toEqual({ args: ['--no-owner'], command: 'pg_dump', env });
  });

  it('runs the program from the folder named', () => {
    expect(
      toPostgresCommand({
        args: [],
        env,
        program: 'psql',
        runner: { binDirectory: '/usr/lib/postgresql/18/bin', kind: 'local' },
      }),
    ).toEqual({
      args: [],
      command: '/usr/lib/postgresql/18/bin/psql',
      env,
    });
  });

  it('runs the program in a Compose service, passing the variables by name only', () => {
    const command = toPostgresCommand({
      args: ['--no-owner'],
      env,
      program: 'pg_dump',
      runner: { kind: 'compose', service: 'db' },
    });

    expect(command).toEqual({
      args: [
        'compose',
        'exec',
        '-T',
        '--env',
        'PGDATABASE',
        '--env',
        'PGPASSWORD',
        '--env',
        'PGUSER',
        'db',
        'pg_dump',
        '--no-owner',
      ],
      command: 'docker',
      env,
    });
    expect(command.args.join(' ')).not.toContain('s3cret');
  });

  it('names the Compose file when one is given', () => {
    expect(
      toPostgresCommand({
        args: ['--quiet'],
        env: {},
        program: 'psql',
        runner: {
          composeFile: '/srv/app/compose.yaml',
          kind: 'compose',
          service: 'db',
        },
      }).args,
    ).toEqual([
      'compose',
      '--file',
      '/srv/app/compose.yaml',
      'exec',
      '-T',
      'db',
      'psql',
      '--quiet',
    ]);
  });
});
