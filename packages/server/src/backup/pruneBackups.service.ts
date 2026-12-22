import { join } from 'node:path';

import type { BackupDependencies, BackupOptions } from './backup.types.ts';

import { assertBackupOptions } from './assert-backup-options.util.ts';
import { listBackups } from './listBackups.service.ts';
import { selectExpiredBackups } from './select-expired-backups.util.ts';

type PruneBackupsArgs = {
  readonly dependencies: BackupDependencies;
  readonly options: BackupOptions;
  /** Kept whatever their age or place. */
  readonly protectedNames?: readonly string[];
};

export const pruneBackups = async ({
  dependencies,
  options,
  protectedNames = [],
}: PruneBackupsArgs) => {
  assertBackupOptions(options);

  const expired = selectExpiredBackups({
    names: await listBackups({ dependencies, options }),
    now: dependencies.now(),
    protectedNames,
    retention: options.retention,
  });

  for (const name of expired) {
    await dependencies.fileSystem.remove(join(options.directory, name));
  }

  return expired;
};
