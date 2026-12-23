import type { BackupRetention } from './backup.types.ts';

import { DAY_MS } from './backup.constants.ts';
import { toDatedBackups } from './to-dated-backups.util.ts';

type SelectExpiredBackupsArgs = {
  readonly names: readonly string[];
  readonly now: Date;
  readonly protectedNames: readonly string[];
  readonly retention: BackupRetention | undefined;
};

export const selectExpiredBackups = ({
  names,
  now,
  protectedNames,
  retention,
}: SelectExpiredBackupsArgs) => {
  if (retention === undefined) {
    return [];
  }

  const dated = toDatedBackups(names);
  const expired =
    'count' in retention
      ? dated.slice(0, Math.max(0, dated.length - retention.count))
      : dated.filter(
          ({ time }) => time < now.getTime() - retention.maxAgeDays * DAY_MS,
        );

  return expired
    .map(({ name }) => name)
    .filter((name) => !protectedNames.includes(name));
};
