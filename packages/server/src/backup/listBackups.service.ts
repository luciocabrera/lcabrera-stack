import type { BackupDependencies, BackupOptions } from './backup.types.ts';

import { toDatedBackups } from './to-dated-backups.util.ts';

type ListBackupsArgs = {
  readonly dependencies: Pick<BackupDependencies, 'fileSystem'>;
  readonly options: Pick<BackupOptions, 'directory'>;
};

export const listBackups = async ({ dependencies, options }: ListBackupsArgs) =>
  toDatedBackups(
    await dependencies.fileSystem.listDirectory(options.directory),
  ).map(({ name }) => name);
