import { join } from 'node:path';

import type { BackupFileSystem, BackupFolder } from './backup.types.ts';

import { FOLDERS_DIRECTORY } from './backup.constants.ts';

type RestoreBackupFoldersArgs = {
  readonly fileSystem: BackupFileSystem;
  readonly folders: readonly BackupFolder[];
  readonly source: string;
};

export const restoreBackupFolders = async ({
  fileSystem,
  folders,
  source,
}: RestoreBackupFoldersArgs) => {
  for (const { name, path } of folders) {
    const saved = join(source, FOLDERS_DIRECTORY, name);

    if (!(await fileSystem.exists(saved))) {
      continue;
    }

    await fileSystem.remove(path);
    await fileSystem.copyDirectory({ from: saved, to: path });
  }
};
