import { describe, expect, it } from 'vite-plus/test';

import { assertRunner } from './assert-runner.util.ts';

describe('assertRunner', () => {
  it('accepts the programs from PATH or from an absolute folder', () => {
    expect(() => {
      assertRunner({ kind: 'local' });
      assertRunner({
        binDirectory: '/usr/lib/postgresql/18/bin',
        kind: 'local',
      });
    }).not.toThrow();
  });

  it('refuses a relative program folder', () => {
    expect(() => {
      assertRunner({ binDirectory: 'bin', kind: 'local' });
    }).toThrow(
      new TypeError(
        'runner.binDirectory must be an absolute path; it is "bin".',
      ),
    );
  });

  it('accepts a Compose service, with or without a Compose file', () => {
    expect(() => {
      assertRunner({ kind: 'compose', service: 'postgres' });
      assertRunner({
        composeFile: '/srv/app/compose.yaml',
        kind: 'compose',
        service: 'db_1.main-x',
      });
    }).not.toThrow();
  });

  it.each(['', '-it', 'a b', 'a;b', '.db'])(
    'refuses the service %j',
    (service) => {
      expect(() => {
        assertRunner({ kind: 'compose', service });
      }).toThrow(
        new TypeError(
          `runner.service must be a Compose service name; it is ${JSON.stringify(service)}.`,
        ),
      );
    },
  );

  it('refuses a relative Compose file', () => {
    expect(() => {
      assertRunner({
        composeFile: 'compose.yaml',
        kind: 'compose',
        service: 'db',
      });
    }).toThrow(
      new TypeError(
        'runner.composeFile must be an absolute path; it is "compose.yaml".',
      ),
    );
  });
});
