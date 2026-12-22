import { BACKUP_COMMANDS } from './backup.constants.ts';

const COMMANDS = new Set<string | undefined>(BACKUP_COMMANDS);

export const isBackupCommand = (
  value: string | undefined,
): value is (typeof BACKUP_COMMANDS)[number] => COMMANDS.has(value);
