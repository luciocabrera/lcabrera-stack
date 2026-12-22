import type { BackupOptions } from './backup.types.ts';

import { assertSafeIdentifier } from '../db/query-builder/assert-safe-identifier.util.ts';
import { assertAbsolutePath } from './assert-absolute-path.util.ts';
import { assertDumpFlags } from './assert-dump-flags.util.ts';
import { assertFolders } from './assert-folders.util.ts';
import { assertPattern } from './assert-pattern.util.ts';
import { assertRetention } from './assert-retention.util.ts';
import { assertRunner } from './assert-runner.util.ts';

const VARIABLE_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;

const WORD_PATTERN = /^[\p{L}\p{N}_-]+$/u;

export const assertBackupOptions = ({
  confirmationWord,
  connection,
  directory,
  dumpFlags = [],
  folders = [],
  retention,
  runner,
  schemas,
}: BackupOptions) => {
  assertAbsolutePath({ label: 'directory', value: directory });
  assertFolders(folders);
  assertDumpFlags(dumpFlags);

  for (const [key, value] of Object.entries(connection)) {
    assertPattern({
      label: `connection.${key}`,
      pattern: VARIABLE_PATTERN,
      rule: 'the name of an environment variable',
      value: String(value),
    });
  }

  if (retention !== undefined) {
    assertRetention(retention);
  }

  if (runner !== undefined) {
    assertRunner(runner);
  }

  if (schemas?.length === 0) {
    throw new TypeError('schemas must name at least one schema.');
  }

  const named = schemas ?? [];

  for (const schema of named) {
    assertSafeIdentifier(schema);
  }

  if (confirmationWord !== undefined) {
    assertPattern({
      label: 'confirmationWord',
      pattern: WORD_PATTERN,
      rule: 'one word of letters, digits, "-" and "_"',
      value: confirmationWord,
    });
  }
};
