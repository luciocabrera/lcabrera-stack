import type { PostgresRunner } from './backup.types.ts';

import { assertAbsolutePath } from './assert-absolute-path.util.ts';
import { assertPattern } from './assert-pattern.util.ts';

const SERVICE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_.-]*$/;

export const assertRunner = (runner: PostgresRunner) => {
  if (runner.kind === 'local') {
    if (runner.binDirectory !== undefined) {
      assertAbsolutePath({
        label: 'runner.binDirectory',
        value: runner.binDirectory,
      });
    }
    return;
  }

  assertPattern({
    label: 'runner.service',
    pattern: SERVICE_PATTERN,
    rule: 'a Compose service name',
    value: runner.service,
  });

  if (runner.composeFile !== undefined) {
    assertAbsolutePath({
      label: 'runner.composeFile',
      value: runner.composeFile,
    });
  }
};
