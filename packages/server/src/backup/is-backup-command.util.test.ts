import { describe, expect, it } from 'vite-plus/test';

import { isBackupCommand } from './is-backup-command.util.ts';

describe('isBackupCommand', () => {
  it.each(['create', 'list', 'prune', 'restore'])('knows %s', (command) => {
    expect(isBackupCommand(command)).toBe(true);
  });

  it.each(['', 'Create', 'delete', undefined])(
    'does not know %j',
    (command) => {
      expect(isBackupCommand(command)).toBe(false);
    },
  );
});
