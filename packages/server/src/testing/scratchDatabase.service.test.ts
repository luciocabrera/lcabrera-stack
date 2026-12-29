import { describe, expect, it, vi } from 'vite-plus/test';

import {
  requireDatabaseUnderCi,
  SUFFIX,
  toDatabaseGate,
  toRefusal,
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
        ciFailure: 'SERVER_TEST_DATABASE_URL must be set under CI',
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
  const register = vi.fn();
  const runIf = vi
    .spyOn(it, 'runIf')
    .mockReturnValue(register as unknown as ReturnType<typeof it.runIf>);

  requireDatabaseUnderCi('probe');
  const written = write.mock.calls.map(([chunk]) => chunk);
  const conditions = runIf.mock.calls.map(([condition]) => condition);
  const titles = register.mock.calls.map(([title]) => title);
  write.mockRestore();
  runIf.mockRestore();

  const gate = toDatabaseGate({
    ci: process.env.CI,
    subject: 'probe',
    url: process.env.SERVER_TEST_DATABASE_URL,
  });

  it('writes the skip note of this environment', () => {
    expect(written).toEqual([gate.skipNote]);
  });

  it('registers the database check under CI only, without running it here', () => {
    expect({ conditions, titles }).toEqual({
      conditions: [gate.isCi],
      titles: [gate.ciTitle],
    });
  });
});

describe('SUFFIX', () => {
  it('joins the process id and the start time', () => {
    expect(SUFFIX).toMatch(/^\d+_\d+$/);
  });
});

describe('toRefusal', () => {
  it('returns what the write was refused with', async () => {
    const refusal = new Error('refused');

    await expect(toRefusal(Promise.reject(refusal))).resolves.toBe(refusal);
  });

  it('fails when the write was accepted', async () => {
    await expect(toRefusal(Promise.resolve())).rejects.toThrow(
      'Postgres accepted a write it should refuse.',
    );
  });
});
