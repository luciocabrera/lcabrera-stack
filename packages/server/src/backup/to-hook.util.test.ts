import { describe, expect, it, vi } from 'vite-plus/test';

import { toHook } from './to-hook.util.ts';

describe('toHook', () => {
  it('runs the command as an argument list in the folder, with the backup names', async () => {
    const runProcess = vi.fn(async () => {});
    const hook = toHook({
      command: ['vp', 'run', 'db:migrate'],
      cwd: '/srv/app',
      runProcess,
    });

    await hook({ name: 'a', savedAs: 'b' });

    expect(runProcess).toHaveBeenCalledWith({
      args: ['run', 'db:migrate'],
      command: 'vp',
      cwd: '/srv/app',
      env: { BACKUP_NAME: 'a', BACKUP_SAVED_AS: 'b' },
    });
  });

  it('sets only the names it is given', async () => {
    const runProcess = vi.fn(async () => {});

    await toHook({ command: ['true'], cwd: '/srv', runProcess })();
    await toHook({ command: ['true'], cwd: '/srv', runProcess })({ name: 'a' });

    expect(runProcess).toHaveBeenNthCalledWith(1, {
      args: [],
      command: 'true',
      cwd: '/srv',
      env: {},
    });
    expect(runProcess).toHaveBeenNthCalledWith(2, {
      args: [],
      command: 'true',
      cwd: '/srv',
      env: { BACKUP_NAME: 'a' },
    });
  });

  it('passes on the failure of the command', async () => {
    const failure = new Error('migrations failed');
    const hook = toHook({
      command: ['migrate'],
      cwd: '/srv',
      runProcess: async () => {
        throw failure;
      },
    });

    await expect(hook()).rejects.toBe(failure);
  });
});
