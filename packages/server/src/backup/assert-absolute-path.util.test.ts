import { describe, expect, it } from 'vite-plus/test';

import { assertAbsolutePath } from './assert-absolute-path.util.ts';

describe('assertAbsolutePath', () => {
  it('accepts an absolute path', () => {
    expect(() => {
      assertAbsolutePath({ label: 'directory', value: '/srv/backups' });
    }).not.toThrow();
  });

  it.each(['backups', './backups', '', '/srv/\0backups'])(
    'refuses %j',
    (value) => {
      expect(() => {
        assertAbsolutePath({ label: 'directory', value });
      }).toThrow(
        new TypeError(
          `directory must be an absolute path; it is ${JSON.stringify(value)}.`,
        ),
      );
    },
  );
});
