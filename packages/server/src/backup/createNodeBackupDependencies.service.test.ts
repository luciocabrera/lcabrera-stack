import { describe, expect, it } from 'vite-plus/test';

import { createNodeBackupDependencies } from './createNodeBackupDependencies.service.ts';

describe('createNodeBackupDependencies', () => {
  it('reads this process environment and the current time', () => {
    const before = Date.now();
    const dependencies = createNodeBackupDependencies();

    expect(dependencies.env).toBe(process.env);
    expect(dependencies.now().getTime()).toBeGreaterThanOrEqual(before);
    expect(dependencies.now().getTime()).toBeLessThanOrEqual(Date.now());
  });

  it('reaches the disk and runs processes', async () => {
    const dependencies = createNodeBackupDependencies();

    await expect(
      dependencies.fileSystem.exists(import.meta.filename),
    ).resolves.toBe(true);
    await expect(
      dependencies.runProcess({
        args: ['-e', 'process.exit(0)'],
        command: process.execPath,
        env: {},
      }),
    ).resolves.toBeUndefined();
  });
});
