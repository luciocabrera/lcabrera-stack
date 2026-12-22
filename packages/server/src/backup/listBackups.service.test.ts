import { describe, expect, it } from 'vite-plus/test';

import { createFakeBackupDependencies } from '../testing/fakeBackupDependencies.service.ts';
import { listBackups } from './listBackups.service.ts';

describe('listBackups', () => {
  it('lists the finished backups, oldest first', async () => {
    const fake = createFakeBackupDependencies();

    fake.writeFile({
      path: '/b/2026-12-20T00-00-00-000Z/database.sql',
      text: '',
    });
    fake.writeFile({
      path: '/b/2026-12-18T00-00-00-000Z/database.sql',
      text: '',
    });
    fake.writeFile({
      path: '/b/2026-12-21T00-00-00-000Z.partial/database.sql',
      text: '',
    });
    fake.writeFile({ path: '/b/notes.txt', text: '' });

    await expect(
      listBackups({
        dependencies: fake.dependencies,
        options: { directory: '/b' },
      }),
    ).resolves.toEqual([
      '2026-12-18T00-00-00-000Z',
      '2026-12-20T00-00-00-000Z',
    ]);
  });

  it('lists none when the directory does not exist', async () => {
    await expect(
      listBackups({
        dependencies: createFakeBackupDependencies().dependencies,
        options: { directory: '/b' },
      }),
    ).resolves.toEqual([]);
  });
});
