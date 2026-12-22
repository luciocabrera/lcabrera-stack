import { toBackupTime } from './to-backup-time.util.ts';

type DatedBackup = {
  readonly name: string;
  readonly time: number;
};

export const toDatedBackups = (names: readonly string[]) =>
  names
    .map((name) => ({ name, time: toBackupTime(name) }))
    .filter((entry): entry is DatedBackup => entry.time !== undefined)
    .toSorted((left, right) => left.time - right.time);
