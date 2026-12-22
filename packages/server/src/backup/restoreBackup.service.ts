import { join } from 'node:path';

import type {
  BackupDependencies,
  BackupOptions,
  ConfirmRestoreArgs,
} from './backup.types.ts';

import { assertBackupOptions } from './assert-backup-options.util.ts';
import { assertDumpComplete } from './assertDumpComplete.service.ts';
import { BackupNotFoundError } from './backup-not-found.error.ts';
import {
  DEFAULT_CONFIRMATION_WORD,
  DEFAULT_SCHEMAS,
  DUMP_FILE,
} from './backup.constants.ts';
import { createBackup } from './createBackup.service.ts';
import { listBackups } from './listBackups.service.ts';
import { restoreBackupFolders } from './restoreBackupFolders.service.ts';
import { toPostgresCommand } from './to-postgres-command.util.ts';
import { toPostgresEnv } from './to-postgres-env.util.ts';
import { toRestoreArgs } from './to-restore-args.util.ts';

type RestoreBackupArgs = {
  /** Answers what the person typed. Not called when `isConfirmed` is true. */
  readonly confirm: (args: ConfirmRestoreArgs) => Promise<string>;
  readonly dependencies: BackupDependencies;
  /** Skips the question, for automation. */
  readonly isConfirmed?: boolean;
  readonly name: string;
  readonly options: BackupOptions;
};

export const restoreBackup = async ({
  confirm,
  dependencies,
  isConfirmed = false,
  name,
  options,
}: RestoreBackupArgs) => {
  assertBackupOptions(options);

  const { env, fileSystem, runProcess } = dependencies;
  const {
    confirmationWord = DEFAULT_CONFIRMATION_WORD,
    connection,
    directory,
    folders = [],
    hooks = {},
    runner = { kind: 'local' },
    schemas = DEFAULT_SCHEMAS,
  } = options;
  const available = await listBackups({ dependencies, options });

  if (!available.includes(name)) {
    throw new BackupNotFoundError({ available, name });
  }

  const source = join(directory, name);
  const dump = join(source, DUMP_FILE);
  const postgresEnv = toPostgresEnv({ env, variables: connection });

  await assertDumpComplete({ fileSystem, path: dump });

  if (!isConfirmed) {
    const answer = await confirm({ name, word: confirmationWord });

    if (answer.trim() !== confirmationWord) {
      return { status: 'cancelled' as const };
    }
  }

  const { name: savedAs } = await createBackup({
    dependencies,
    options,
    protectedNames: [name],
  });

  await hooks.beforeRestore?.({ name, savedAs });
  await restoreBackupFolders({ fileSystem, folders, source });
  await runProcess({
    ...toPostgresCommand({
      args: toRestoreArgs(schemas),
      env: postgresEnv,
      program: 'psql',
      runner,
    }),
    stdinFile: dump,
  });
  await hooks.afterRestore?.({ name, savedAs });

  return { savedAs, status: 'restored' as const };
};
