import { BACKUP_NAME_PATTERN } from './backup.constants.ts';
import { toBackupName } from './to-backup-name.util.ts';

export const toBackupTime = (name: string) => {
  const parts = BACKUP_NAME_PATTERN.exec(name);

  if (parts === null) {
    return undefined;
  }

  const [, year, month, day, hour, minute, second, millisecond] = parts;
  const time = Date.parse(
    `${year}-${month}-${day}T${hour}:${minute}:${second}.${millisecond}Z`,
  );

  return Number.isNaN(time) || toBackupName(new Date(time)) !== name
    ? undefined
    : time;
};
