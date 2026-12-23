import type {
  BackupDependencies,
  BackupOptions,
  ConfirmRestoreArgs,
} from './backup.types.ts';

import { createBackup } from './createBackup.service.ts';
import { listBackups } from './listBackups.service.ts';
import { pruneBackups } from './pruneBackups.service.ts';
import { restoreBackup } from './restoreBackup.service.ts';
import { toBackupListing } from './to-backup-listing.util.ts';

type RunBackupCommandArgs = {
  readonly command: 'create' | 'list' | 'prune' | 'restore';
  readonly confirm: (args: ConfirmRestoreArgs) => Promise<string>;
  readonly dependencies: BackupDependencies;
  readonly isConfirmed: boolean;
  readonly name: string | undefined;
  readonly options: BackupOptions;
};

export const runBackupCommand = async ({
  command,
  confirm,
  dependencies,
  isConfirmed,
  name,
  options,
}: RunBackupCommandArgs) => {
  if (command === 'create') {
    const created = await createBackup({ dependencies, options });

    return {
      exitCode: 0,
      lines: [
        `Saved ${created.name}.`,
        ...created.removed.map((removed) => `Removed ${removed}.`),
      ],
    };
  }

  if (command === 'prune') {
    const removed = await pruneBackups({ dependencies, options });

    return {
      exitCode: 0,
      lines: removed.map((entry) => `Removed ${entry}.`),
    };
  }

  if (command === 'list' || name === undefined) {
    const listing = toBackupListing({
      directory: options.directory,
      names: await listBackups({ dependencies, options }),
    });

    return {
      exitCode: 0,
      lines:
        command === 'list'
          ? listing
          : [
              ...listing,
              'Name the one to restore: lcabrera-backup restore <name>',
            ],
    };
  }

  const restored = await restoreBackup({
    confirm,
    dependencies,
    isConfirmed,
    name,
    options,
  });

  return restored.status === 'restored'
    ? {
        exitCode: 0,
        lines: [
          `Restored ${name}. The state it replaced is saved as ${restored.savedAs}.`,
        ],
      }
    : { exitCode: 1, lines: ['Nothing was changed.'] };
};
