import type { BackupFolder } from './backup.types.ts';

import { assertAbsolutePath } from './assert-absolute-path.util.ts';
import { assertPattern } from './assert-pattern.util.ts';

const FOLDER_NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

export const assertFolders = (folders: readonly BackupFolder[]) => {
  const seen = new Set<string>();

  for (const [index, { name, path }] of folders.entries()) {
    const label = `folders[${String(index)}]`;

    assertPattern({
      label: `${label}.name`,
      pattern: FOLDER_NAME_PATTERN,
      rule: 'letters, digits, "-" and "_", starting with a letter or a digit',
      value: name,
    });
    assertAbsolutePath({ label: `${label}.path`, value: path });

    if (seen.has(name)) {
      throw new TypeError(`${label}.name repeats the name ${name}.`);
    }

    seen.add(name);
  }
};
