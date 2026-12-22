import { describe, expect, it } from 'vite-plus/test';

import type { BackupOptions } from './backup.types.ts';

import { assertBackupOptions } from './assert-backup-options.util.ts';

const options: BackupOptions = {
  connection: { database: 'APP_DB' },
  directory: '/srv/backups',
};

const refusal = (overrides: Partial<BackupOptions>) => () => {
  assertBackupOptions({ ...options, ...overrides });
};

describe('assertBackupOptions', () => {
  it('accepts the least options and the most', () => {
    expect(refusal({})).not.toThrow();
    expect(
      refusal({
        confirmationWord: 'wipe-it_2',
        connection: {
          database: 'APP_DB',
          host: 'APP_HOST',
          password: 'APP_PASSWORD',
          port: 'APP_PORT',
          user: '_app_user1',
        },
        dumpFlags: ['--no-owner'],
        folders: [{ name: 'uploads', path: '/srv/uploads' }],
        retention: { count: 3 },
        runner: { kind: 'compose', service: 'db' },
        schemas: ['public', 'app'],
      }),
    ).not.toThrow();
  });

  it('accepts a word in any script', () => {
    expect(refusal({ confirmationWord: 'restaurar' })).not.toThrow();
    expect(refusal({ confirmationWord: 'wiederherstellen' })).not.toThrow();
    expect(refusal({ confirmationWord: 'восстановить' })).not.toThrow();
  });

  it('refuses a relative directory', () => {
    expect(refusal({ directory: 'backups' })).toThrow(
      new TypeError('directory must be an absolute path; it is "backups".'),
    );
  });

  it('checks the folders, the flags, the retention and the runner', () => {
    expect(refusal({ folders: [{ name: '', path: '/x' }] })).toThrow(
      /^folders\[0\]\.name must be/,
    );
    expect(refusal({ dumpFlags: ['--file=x'] })).toThrow(
      /^dumpFlags\[0\] may not be --file/,
    );
    expect(refusal({ retention: { count: 0 } })).toThrow(
      /^retention\.count must be/,
    );
    expect(refusal({ runner: { kind: 'compose', service: '' } })).toThrow(
      /^runner\.service must be/,
    );
  });

  it.each(['APP DB', '1APP', 'APP-DB', '', '$APP'])(
    'refuses the variable name %j',
    (database) => {
      expect(refusal({ connection: { database } })).toThrow(
        new TypeError(
          `connection.database must be the name of an environment variable; it is ${JSON.stringify(database)}.`,
        ),
      );
    },
  );

  it('names the connection key it refuses', () => {
    expect(
      refusal({ connection: { database: 'APP_DB', password: 'bad name' } }),
    ).toThrow(/^connection\.password must be/);
  });

  it('refuses an empty schema list and an unsafe schema', () => {
    expect(refusal({ schemas: [] })).toThrow(
      new TypeError('schemas must name at least one schema.'),
    );
    expect(refusal({ schemas: ['public', 'App"; DROP'] })).toThrow(
      new Error('Unsafe identifier: "App"; DROP"'),
    );
  });

  it.each(['', 'two words', 'yes!', 'a\nb'])(
    'refuses the confirmation word %j',
    (confirmationWord) => {
      expect(refusal({ confirmationWord })).toThrow(
        new TypeError(
          `confirmationWord must be one word of letters, digits, "-" and "_"; it is ${JSON.stringify(confirmationWord)}.`,
        ),
      );
    },
  );
});
