import { resolve } from 'node:path';

import type { PostgresRunner } from './backup.types.ts';

type ResolveRunnerPathsArgs = {
  readonly directory: string;
  readonly runner: PostgresRunner;
};

export const resolveRunnerPaths = ({
  directory,
  runner,
}: ResolveRunnerPathsArgs) => {
  if (runner.kind === 'local') {
    return runner.binDirectory === undefined
      ? runner
      : { ...runner, binDirectory: resolve(directory, runner.binDirectory) };
  }

  return runner.composeFile === undefined
    ? runner
    : { ...runner, composeFile: resolve(directory, runner.composeFile) };
};
