import { describe, expect, it, vi } from 'vite-plus/test';

import {
  requireDatabaseUnderCi,
  SUFFIX,
  toDatabaseGate,
} from './scratchDatabase.service.ts';

const SKIP_NOTE =
  'Skipping the Postgres change-log tests: SERVER_TEST_DATABASE_URL is unset.\n';

describe('toDatabaseGate', () => {
  it.each([
    { ci: undefined, isCi: false, skipNote: SKIP_NOTE, url: undefined },
    { ci: '', isCi: false, skipNote: SKIP_NOTE, url: '' },
    { ci: '0', isCi: false, skipNote: SKIP_NOTE, url: undefined },
    { ci: 'false', isCi: false, skipNote: SKIP_NOTE, url: undefined },
    { ci: 'fallow', isCi: true, skipNote: '', url: undefined },
    { ci: 'true', isCi: true, skipNote: '', url: undefined },
    { ci: '1', isCi: true, skipNote: '', url: 'postgres://db' },
    { ci: undefined, isCi: false, skipNote: '', url: 'postgres://db' },
  ])(
    'reads CI=$ci with url=$url as isCi $isCi',
    ({ ci, isCi, skipNote, url }) => {
      expect(toDatabaseGate({ ci, subject: 'change-log', url })).toEqual({
        ciTitle: 'has a database for the change-log tests under CI',
        isCi,
        skipNote,
      });
    },
  );
});

describe('requireDatabaseUnderCi', () => {
  const write = vi
    .spyOn(process.stderr, 'write')
    .mockImplementation(() => true);

  requireDatabaseUnderCi('probe');
  const written = write.mock.calls.map(([chunk]) => chunk);
  write.mockRestore();

  it('writes the skip note of this environment', () => {
    expect(written).toEqual([
      toDatabaseGate({
        ci: process.env.CI,
        subject: 'probe',
        url: process.env.SERVER_TEST_DATABASE_URL,
      }).skipNote,
    ]);
  });
});

describe('SUFFIX', () => {
  it('joins the process id and the start time', () => {
    expect(SUFFIX).toMatch(/^\d+_\d+$/);
  });
});
