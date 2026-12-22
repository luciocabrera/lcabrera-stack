import { describe, expect, it } from 'vite-plus/test';

import { createFakeBackupDependencies } from './fakeBackupDependencies.service.ts';

describe('createFakeBackupDependencies', () => {
  it('creates every parent of a written file', () => {
    const fake = createFakeBackupDependencies();

    fake.writeFile({ path: '/root/a/b.txt', text: 'b' });

    expect(fake.paths()).toEqual(['/root', '/root/a', '/root/a/b.txt']);
  });

  it('creates a directory and its parents', async () => {
    const fake = createFakeBackupDependencies();

    await fake.dependencies.fileSystem.ensureDirectory('/root/a');

    expect(fake.paths()).toEqual(['/root', '/root/a']);
    expect(fake.events).toEqual(['mkdir /root/a']);
  });

  it('copies a tree and keeps the source', async () => {
    const fake = createFakeBackupDependencies();

    fake.writeFile({ path: '/from/a.txt', text: 'a' });
    await fake.dependencies.fileSystem.copyDirectory({
      from: '/from',
      to: '/to/deep',
    });

    expect(fake.paths()).toEqual([
      '/from',
      '/from/a.txt',
      '/to',
      '/to/deep',
      '/to/deep/a.txt',
    ]);
    expect(fake.readFile('/to/deep/a.txt')).toBe('a');
  });

  it('renames a tree and removes the source', async () => {
    const fake = createFakeBackupDependencies();

    fake.writeFile({ path: '/from/a.txt', text: 'a' });
    await fake.dependencies.fileSystem.rename({ from: '/from', to: '/to' });

    expect(fake.paths()).toEqual(['/to', '/to/a.txt']);
  });

  it('refuses to copy from a path that does not exist', async () => {
    const fake = createFakeBackupDependencies();

    await expect(
      fake.dependencies.fileSystem.copyDirectory({ from: '/none', to: '/to' }),
    ).rejects.toMatchObject({
      code: 'ENOENT',
      message: "ENOENT: no such file or directory, '/none'",
    });
    expect(fake.paths()).toEqual([]);
  });

  it('refuses to copy onto a path that exists', async () => {
    const fake = createFakeBackupDependencies();

    fake.writeFile({ path: '/from/a.txt', text: 'a' });
    fake.writeFile({ path: '/to/b.txt', text: 'b' });

    await expect(
      fake.dependencies.fileSystem.copyDirectory({ from: '/from', to: '/to' }),
    ).rejects.toThrow(new Error('EEXIST: /to'));
    expect(fake.paths()).toEqual(['/from', '/from/a.txt', '/to', '/to/b.txt']);
  });

  it('lists only the direct children of a directory', async () => {
    const fake = createFakeBackupDependencies();

    fake.writeFile({ path: '/root/a/one.txt', text: '1' });
    fake.writeFile({ path: '/root/a/deep/two.txt', text: '2' });
    fake.writeFile({ path: '/root/ab/three.txt', text: '3' });

    await expect(
      fake.dependencies.fileSystem.listDirectory('/root/a'),
    ).resolves.toEqual(['one.txt', 'deep']);
  });
});
