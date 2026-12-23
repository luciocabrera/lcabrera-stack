import { describe, expect, it } from 'vite-plus/test';

import { assertDumpFlags } from './assert-dump-flags.util.ts';

describe('assertDumpFlags', () => {
  it('accepts long flags with and without a value', () => {
    expect(() => {
      assertDumpFlags([
        '--no-owner',
        '--exclude-table-data=sessions',
        '--filter=a=b',
        '--exclude-table=--x',
      ]);
    }).not.toThrow();
  });

  it.each([
    { flag: '-f', name: '"-f"' },
    { flag: 'no-owner', name: '"no-owner"' },
    { flag: '--', name: '"--"' },
    { flag: '--No-owner', name: '"--No-owner"' },
    { flag: '--1=x', name: '"--1"' },
    { flag: ' --no-owner', name: '" --no-owner"' },
    { flag: '--a b', name: '"--a b"' },
  ])('refuses $flag, which is not a long flag', ({ flag, name }) => {
    expect(() => {
      assertDumpFlags(['--no-owner', flag]);
    }).toThrow(
      new TypeError(
        `dumpFlags[1] must be a long flag such as --no-owner or --exclude-table=name; it is ${name}.`,
      ),
    );
  });

  it.each([
    '--exclude-table=a\nb',
    '--exclude-table=a\rb',
    '--exclude-table=a\0b',
  ])('refuses a value with a line break or a NUL: %j', (flag) => {
    expect(() => {
      assertDumpFlags([flag]);
    }).toThrow(
      new TypeError('dumpFlags[0] may not hold a line break or a NUL.'),
    );
  });

  it.each([
    { flag: '--file=/tmp/x', reserved: '--file' },
    { flag: '--fil=/tmp/x', reserved: '--file' },
    { flag: '--format=custom', reserved: '--format' },
    { flag: '--form', reserved: '--format' },
    { flag: '--dbname=other', reserved: '--dbname' },
    { flag: '--host=elsewhere', reserved: '--host' },
    { flag: '--port=1', reserved: '--port' },
    { flag: '--username=root', reserved: '--username' },
    { flag: '--password', reserved: '--password' },
    { flag: '--help', reserved: '--help' },
    { flag: '--version', reserved: '--version' },
  ])('refuses $flag, which the backup sets itself', ({ flag, reserved }) => {
    expect(() => {
      assertDumpFlags([flag]);
    }).toThrow(
      new TypeError(
        `dumpFlags[0] may not be ${reserved}: the backup sets the output and the connection itself.`,
      ),
    );
  });

  it('accepts a flag that only begins like a reserved one', () => {
    expect(() => {
      assertDumpFlags(['--filter=rules.txt', '--no-password']);
    }).not.toThrow();
  });
});
