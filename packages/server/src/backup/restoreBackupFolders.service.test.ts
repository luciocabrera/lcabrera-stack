import { describe, expect, it } from 'vite-plus/test';

import { createFakeBackupDependencies } from '../testing/fakeBackupDependencies.service.ts';
import { restoreBackupFolders } from './restoreBackupFolders.service.ts';

describe('restoreBackupFolders', () => {
  it('replaces each folder the backup holds and leaves the others alone', async () => {
    const fake = createFakeBackupDependencies();

    fake.writeFile({ path: '/b/n/folders/uploads/old.png', text: 'old' });
    fake.writeFile({ path: '/app/uploads/new.png', text: 'new' });
    fake.writeFile({ path: '/app/media/kept.png', text: 'kept' });

    await restoreBackupFolders({
      fileSystem: fake.dependencies.fileSystem,
      folders: [
        { name: 'uploads', path: '/app/uploads' },
        { name: 'media', path: '/app/media' },
      ],
      source: '/b/n',
    });

    expect(fake.events).toEqual([
      'remove /app/uploads',
      'copy /b/n/folders/uploads -> /app/uploads',
    ]);
    expect(fake.readFile('/app/uploads/old.png')).toBe('old');
    expect(fake.paths()).not.toContain('/app/uploads/new.png');
    expect(fake.readFile('/app/media/kept.png')).toBe('kept');
  });
});
