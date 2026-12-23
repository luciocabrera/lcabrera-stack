import { join } from 'node:path';

import type { BackupFileSystem, BackupFolder } from './backup.types.ts';

import { FOLDERS_DIRECTORY } from './backup.constants.ts';

type CopyBackupFoldersArgs = {
  readonly draft: string;
  readonly fileSystem: BackupFileSystem;
  readonly folders: readonly BackupFolder[];
};

export const copyBackupFolders = async ({
  draft,
  fileSystem,
  folders,
}: CopyBackupFoldersArgs) => {
  for (const { name, path } of folders) {
    const target = join(draft, FOLDERS_DIRECTORY, name);

    if (await fileSystem.exists(path)) {
      await fileSystem.copyDirectory({ from: path, to: target });
    } else {
      await fileSystem.ensureDirectory(target);
    }
  }
};
