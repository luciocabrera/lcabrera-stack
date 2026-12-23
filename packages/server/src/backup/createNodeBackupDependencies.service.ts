import type { BackupDependencies } from './backup.types.ts';

import { createNodeFileSystem } from './createNodeFileSystem.service.ts';
import { createNodeProcessRunner } from './createNodeProcessRunner.service.ts';

export const createNodeBackupDependencies = (): BackupDependencies => ({
  env: process.env,
  fileSystem: createNodeFileSystem(),
  now: () => new Date(),
  runProcess: createNodeProcessRunner(),
});
