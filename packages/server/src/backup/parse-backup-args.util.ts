import { parseArgs } from 'node:util';

import { DEFAULT_CONFIG_FILE } from './backup.constants.ts';
import { isBackupCommand } from './is-backup-command.util.ts';

export const parseBackupArgs = (argv: readonly string[]) => {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    args: [...argv],
    options: {
      config: { short: 'c', type: 'string' },
      help: { short: 'h', type: 'boolean' },
      yes: { short: 'y', type: 'boolean' },
    },
    strict: true,
  });
  const [command, name, unexpected] = positionals;

  if (values.help === true) {
    return { kind: 'help' as const };
  }

  if (!isBackupCommand(command)) {
    throw new TypeError(
      command === undefined
        ? 'Name a command.'
        : `Unknown command ${JSON.stringify(command)}.`,
    );
  }

  if (
    unexpected !== undefined ||
    (name !== undefined && command !== 'restore')
  ) {
    throw new TypeError(`${command} takes no further arguments.`);
  }

  return {
    command,
    configPath: values.config ?? DEFAULT_CONFIG_FILE,
    isConfirmed: values.yes === true,
    kind: 'run' as const,
    name,
  };
};
