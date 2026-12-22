import { describe, expect, it } from 'vite-plus/test';

import { resolveInsideFolder } from './resolve-inside-folder.util.ts';

describe('resolveInsideFolder', () => {
  it.each([
    { expected: '/srv/app/backup.json', path: 'backup.json' },
    { expected: '/srv/app/ops/backup.json', path: 'ops/../ops/backup.json' },
    { expected: '/srv/app/ops/backup.json', path: '/srv/app/ops/backup.json' },
  ])('resolves $path inside the folder', ({ expected, path }) => {
    expect(
      resolveInsideFolder({ folder: '/srv/app/', label: '--config', path }),
    ).toBe(expected);
  });

  it('resolves inside the root folder', () => {
    expect(
      resolveInsideFolder({ folder: '/', label: '--config', path: 'a.json' }),
    ).toBe('/a.json');
  });

  it.each([
    { path: '../backup.json' },
    { path: '/etc/backup.json' },
    { path: '/srv/application/backup.json' },
    { path: '.' },
  ])('refuses $path, which leaves the folder', ({ path }) => {
    expect(() =>
      resolveInsideFolder({ folder: '/srv/app', label: '--config', path }),
    ).toThrow(
      new TypeError(
        `--config must name a file inside /srv/app; it is ${JSON.stringify(path)}.`,
      ),
    );
  });
});
