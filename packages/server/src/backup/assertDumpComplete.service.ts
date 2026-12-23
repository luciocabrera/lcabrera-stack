import type { BackupFileSystem } from './backup.types.ts';

import { DUMP_TAIL_BYTES, DUMP_TRAILER } from './backup.constants.ts';
import { IncompleteDumpError } from './incomplete-dump.error.ts';

type AssertDumpCompleteArgs = {
  readonly fileSystem: BackupFileSystem;
  readonly path: string;
};

export const assertDumpComplete = async ({
  fileSystem,
  path,
}: AssertDumpCompleteArgs) => {
  const tail = await fileSystem.readTail({ bytes: DUMP_TAIL_BYTES, path });

  if (!tail.includes(DUMP_TRAILER)) {
    throw new IncompleteDumpError({ path });
  }
};
