import { describe, expect, it } from 'vite-plus/test';

import { createFakeBackupDependencies } from '../testing/fakeBackupDependencies.service.ts';
import { copyBackupFolders } from './copyBackupFolders.service.ts';

describe('copyBackupFolders', () => {
  it('copies each folder under its name, and keeps an empty one for a missing folder', async () => {
    const fake = createFakeBackupDependencies();

    fake.writeFile({ path: '/app/uploads/a.png', text: 'png' });

    await copyBackupFolders({
      draft: '/b/n.partial',
      fileSystem: fake.dependencies.fileSystem,
      folders: [
        { name: 'uploads', path: '/app/uploads' },
        { name: 'cache', path: '/app/cache' },
      ],
    });

    expect(fake.events).toEqual([
      'copy /app/uploads -> /b/n.partial/folders/uploads',
      'mkdir /b/n.partial/folders/cache',
    ]);
    expect(fake.readFile('/b/n.partial/folders/uploads/a.png')).toBe('png');
    expect(fake.paths()).not.toContain('/app/cache');
  });
});
