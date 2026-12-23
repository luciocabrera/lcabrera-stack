import { resolve } from 'node:path';

import type { BackupOptions, RunProcess } from './backup.types.ts';
import type { BackupConfig } from './backupConfig.schema.ts';

import { resolveRunnerPaths } from './resolve-runner-paths.util.ts';
import { toHook } from './to-hook.util.ts';

type ToBackupOptionsArgs = {
  readonly config: BackupConfig;
  readonly directory: string;
  readonly runProcess: RunProcess;
};

export const toBackupOptions = ({
  config,
  directory,
  runProcess,
}: ToBackupOptionsArgs) => {
  const { hooks = {}, runner, ...rest } = config;
  const hook = (command: readonly [string, ...string[]] | undefined) =>
    command === undefined
      ? undefined
      : toHook({ command, cwd: directory, runProcess });

  return {
    ...rest,
    directory: resolve(directory, config.directory),
    folders: config.folders?.map((folder) => ({
      ...folder,
      path: resolve(directory, folder.path),
    })),
    hooks: {
      afterBackup: hook(hooks.afterBackup),
      afterRestore: hook(hooks.afterRestore),
      beforeBackup: hook(hooks.beforeBackup),
      beforeRestore: hook(hooks.beforeRestore),
    },
    runner:
      runner === undefined
        ? undefined
        : resolveRunnerPaths({ directory, runner }),
  } satisfies BackupOptions;
};
