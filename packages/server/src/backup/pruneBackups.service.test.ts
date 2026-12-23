import { describe, expect, it } from 'vite-plus/test';

import type { BackupOptions } from './backup.types.ts';

import { createFakeBackupDependencies } from '../testing/fakeBackupDependencies.service.ts';
import { pruneBackups } from './pruneBackups.service.ts';

const options: BackupOptions = {
  connection: { database: 'APP_DB' },
  directory: '/b',
};

const seed = () => {
  const fake = createFakeBackupDependencies({
    now: () => new Date('2026-12-20T12:00:00.000Z'),
  });

  for (const day of ['17', '18', '19', '20']) {
    fake.writeFile({
      path: `/b/2026-12-${day}T00-00-00-000Z/database.sql`,
      text: '',
    });
  }

  return fake;
};

describe('pruneBackups', () => {
  it('removes the backups past the count, oldest first, and answers them', async () => {
    const fake = seed();

    await expect(
      pruneBackups({
        dependencies: fake.dependencies,
        options: { ...options, retention: { count: 2 } },
      }),
    ).resolves.toEqual([
      '2026-12-17T00-00-00-000Z',
      '2026-12-18T00-00-00-000Z',
    ]);
    expect(fake.events).toEqual([
      'remove /b/2026-12-17T00-00-00-000Z',
      'remove /b/2026-12-18T00-00-00-000Z',
    ]);
    expect(fake.paths()).toEqual([
      '/b',
      '/b/2026-12-19T00-00-00-000Z',
      '/b/2026-12-19T00-00-00-000Z/database.sql',
      '/b/2026-12-20T00-00-00-000Z',
      '/b/2026-12-20T00-00-00-000Z/database.sql',
    ]);
  });

  it('removes the backups past the age by the clock it is given', async () => {
    const fake = seed();

    await expect(
      pruneBackups({
        dependencies: fake.dependencies,
        options: { ...options, retention: { maxAgeDays: 2.5 } },
      }),
    ).resolves.toEqual(['2026-12-17T00-00-00-000Z']);
  });

  it('keeps the protected names', async () => {
    const fake = seed();

    await expect(
      pruneBackups({
        dependencies: fake.dependencies,
        options: { ...options, retention: { count: 1 } },
        protectedNames: ['2026-12-17T00-00-00-000Z'],
      }),
    ).resolves.toEqual([
      '2026-12-18T00-00-00-000Z',
      '2026-12-19T00-00-00-000Z',
    ]);
  });

  it('removes nothing without a retention', async () => {
    const fake = seed();

    await expect(
      pruneBackups({ dependencies: fake.dependencies, options }),
    ).resolves.toEqual([]);
    expect(fake.events).toEqual([]);
  });

  it('refuses invalid options before it removes anything', async () => {
    const fake = seed();

    await expect(
      pruneBackups({
        dependencies: fake.dependencies,
        options: { ...options, retention: { count: 0 } },
      }),
    ).rejects.toThrow(RangeError);
    expect(fake.events).toEqual([]);
  });
});
