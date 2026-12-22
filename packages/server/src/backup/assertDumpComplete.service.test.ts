import { describe, expect, it } from 'vite-plus/test';

import {
  COMPLETE_DUMP,
  createFakeBackupDependencies,
} from '../testing/fakeBackupDependencies.service.ts';
import { assertDumpComplete } from './assertDumpComplete.service.ts';
import { IncompleteDumpError } from './incomplete-dump.error.ts';

describe('assertDumpComplete', () => {
  it('accepts a dump whose end holds the completion line', async () => {
    const fake = createFakeBackupDependencies();

    fake.writeFile({
      path: '/b/database.sql',
      text: `${'x'.repeat(5000)}${COMPLETE_DUMP}`,
    });

    await expect(
      assertDumpComplete({
        fileSystem: fake.dependencies.fileSystem,
        path: '/b/database.sql',
      }),
    ).resolves.toBeUndefined();
  });

  it('refuses a dump that stops before it', async () => {
    const fake = createFakeBackupDependencies();

    fake.writeFile({ path: '/b/database.sql', text: 'CREATE TABLE t (' });

    await expect(
      assertDumpComplete({
        fileSystem: fake.dependencies.fileSystem,
        path: '/b/database.sql',
      }),
    ).rejects.toThrow(new IncompleteDumpError({ path: '/b/database.sql' }));
  });

  it('reads only the end, so a completion line further up does not count', async () => {
    const fake = createFakeBackupDependencies();

    fake.writeFile({
      path: '/b/database.sql',
      text: `${COMPLETE_DUMP}${'x'.repeat(1024)}`,
    });

    await expect(
      assertDumpComplete({
        fileSystem: fake.dependencies.fileSystem,
        path: '/b/database.sql',
      }),
    ).rejects.toThrow(IncompleteDumpError);
  });
});
