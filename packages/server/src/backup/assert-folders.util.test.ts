import { describe, expect, it } from 'vite-plus/test';

import { assertFolders } from './assert-folders.util.ts';

describe('assertFolders', () => {
  it('accepts no folders and named absolute ones', () => {
    expect(() => {
      assertFolders([]);
      assertFolders([
        { name: 'uploads', path: '/srv/app/uploads' },
        { name: 'Media_2-x', path: '/srv/media' },
      ]);
    }).not.toThrow();
  });

  it.each(['', '-x', '_x', 'a/b', '..', 'a b', 'a.b'])(
    'refuses the name %j',
    (name) => {
      expect(() => {
        assertFolders([{ name, path: '/srv/x' }]);
      }).toThrow(
        new TypeError(
          `folders[0].name must be letters, digits, "-" and "_", starting with a letter or a digit; it is ${JSON.stringify(name)}.`,
        ),
      );
    },
  );

  it('refuses a relative path', () => {
    expect(() => {
      assertFolders([
        { name: 'a', path: '/srv/a' },
        { name: 'b', path: 'b' },
      ]);
    }).toThrow(
      new TypeError('folders[1].path must be an absolute path; it is "b".'),
    );
  });

  it('refuses a name used twice', () => {
    expect(() => {
      assertFolders([
        { name: 'uploads', path: '/srv/a' },
        { name: 'uploads', path: '/srv/b' },
      ]);
    }).toThrow(new TypeError('folders[1].name repeats the name uploads.'));
  });
});
