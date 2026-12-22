import { join } from 'node:path';

import type { BackupDependencies, BackupOptions } from './backup.types.ts';

import { assertBackupOptions } from './assert-backup-options.util.ts';
import { assertDumpComplete } from './assertDumpComplete.service.ts';
import { DUMP_FILE, PARTIAL_SUFFIX } from './backup.constants.ts';
import { copyBackupFolders } from './copyBackupFolders.service.ts';
import { pruneBackups } from './pruneBackups.service.ts';
import { toBackupName } from './to-backup-name.util.ts';
import { toPostgresCommand } from './to-postgres-command.util.ts';
import { toPostgresEnv } from './to-postgres-env.util.ts';

type CreateBackupArgs = {
  readonly dependencies: BackupDependencies;
  readonly options: BackupOptions;
  /** Kept by the pruning that follows, besides the new backup. */
  readonly protectedNames?: readonly string[];
};

export const createBackup = async ({
  dependencies,
  options,
  protectedNames = [],
}: CreateBackupArgs) => {
  assertBackupOptions(options);

  const { env, fileSystem, now, runProcess } = dependencies;
  const {
    connection,
    directory,
    dumpFlags = [],
    folders = [],
    hooks = {},
    runner = { kind: 'local' },
  } = options;
  const postgresEnv = toPostgresEnv({ env, variables: connection });

  await hooks.beforeBackup?.();

  const name = toBackupName(now());
  const folder = join(directory, name);
  const draft = `${folder}${PARTIAL_SUFFIX}`;
  const dump = join(draft, DUMP_FILE);

  await fileSystem.ensureDirectory(draft);

  try {
    await runProcess({
      ...toPostgresCommand({
        args: ['--no-password', ...dumpFlags],
        env: postgresEnv,
        program: 'pg_dump',
        runner,
      }),
      stdoutFile: dump,
    });
    await assertDumpComplete({ fileSystem, path: dump });
    await copyBackupFolders({ draft, fileSystem, folders });
    await fileSystem.rename({ from: draft, to: folder });
  } catch (error) {
    await fileSystem.remove(draft);
    throw error;
  }

  const removed = await pruneBackups({
    dependencies,
    options,
    protectedNames: [name, ...protectedNames],
  });

  await hooks.afterBackup?.({ name });

  return { name, removed };
};
