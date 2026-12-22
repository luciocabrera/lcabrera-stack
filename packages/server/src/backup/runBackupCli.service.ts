import { dirname } from 'node:path';

import type { BackupDependencies, ConfirmRestoreArgs } from './backup.types.ts';

import { BACKUP_USAGE } from './backup.constants.ts';
import { backupConfigSchema } from './backupConfig.schema.ts';
import { parseBackupArgs } from './parse-backup-args.util.ts';
import { resolveInsideFolder } from './resolve-inside-folder.util.ts';
import { runBackupCommand } from './runBackupCommand.service.ts';
import { toBackupOptions } from './to-backup-options.util.ts';
import { toCliErrorMessage } from './to-cli-error-message.util.ts';

type RunBackupCliArgs = {
  readonly argv: readonly string[];
  readonly confirm: (args: ConfirmRestoreArgs) => Promise<string>;
  readonly cwd: string;
  readonly dependencies: BackupDependencies;
  readonly write: (text: string) => void;
  readonly writeError: (text: string) => void;
};

const USAGE_EXIT_CODE = 2;

type ParseArgs = {
  readonly argv: readonly string[];
  readonly cwd: string;
};

const parse = ({ argv, cwd }: ParseArgs) => {
  try {
    const parsed = parseBackupArgs(argv);

    return parsed.kind === 'help'
      ? parsed
      : {
          command: parsed.command,
          configPath: resolveInsideFolder({
            folder: cwd,
            label: '--config',
            path: parsed.configPath,
          }),
          isConfirmed: parsed.isConfirmed,
          kind: parsed.kind,
          name: parsed.name,
        };
  } catch (error) {
    return {
      kind: 'usage' as const,
      message: error instanceof Error ? error.message : String(error),
    };
  }
};

export const runBackupCli = async ({
  argv,
  confirm,
  cwd,
  dependencies,
  write,
  writeError,
}: RunBackupCliArgs) => {
  const parsed = parse({ argv, cwd });

  if (parsed.kind === 'help') {
    write(BACKUP_USAGE);
    return 0;
  }

  if (parsed.kind === 'usage') {
    writeError(`${parsed.message}\n\n${BACKUP_USAGE}`);
    return USAGE_EXIT_CODE;
  }

  const { configPath } = parsed;

  try {
    const config = backupConfigSchema.parse(
      JSON.parse(await dependencies.fileSystem.readText(configPath)),
    );
    const { exitCode, lines } = await runBackupCommand({
      command: parsed.command,
      confirm,
      dependencies,
      isConfirmed: parsed.isConfirmed,
      name: parsed.name,
      options: toBackupOptions({
        config,
        directory: dirname(configPath),
        runProcess: dependencies.runProcess,
      }),
    });

    write(lines.map((line) => `${line}\n`).join(''));

    return exitCode;
  } catch (error) {
    writeError(`${toCliErrorMessage({ configPath, error })}\n`);
    return 1;
  }
};
