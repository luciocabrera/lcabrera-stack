import { join } from 'node:path';

import type { PostgresRunner } from './backup.types.ts';

type ToPostgresCommandArgs = {
  readonly args: readonly string[];
  readonly env: Readonly<Record<string, string>>;
  readonly program: 'pg_dump' | 'psql';
  readonly runner: PostgresRunner;
};

export const toPostgresCommand = ({
  args,
  env,
  program,
  runner,
}: ToPostgresCommandArgs) => {
  if (runner.kind === 'local') {
    return {
      args,
      command:
        runner.binDirectory === undefined
          ? program
          : join(runner.binDirectory, program),
      env,
    };
  }

  return {
    args: [
      'compose',
      ...(runner.composeFile === undefined
        ? []
        : ['--file', runner.composeFile]),
      'exec',
      '-T',
      ...Object.keys(env)
        .toSorted((left, right) => left.localeCompare(right))
        .flatMap((name) => ['--env', name]),
      runner.service,
      program,
      ...args,
    ],
    command: 'docker',
    env,
  };
};
