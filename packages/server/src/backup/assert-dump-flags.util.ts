import { assertPattern } from './assert-pattern.util.ts';

const FLAG_NAME_PATTERN = /^--[a-z][a-z-]*$/;

const LINE_BREAK_PATTERN = /[\0\n\r]/;

const RESERVED_DUMP_FLAGS = [
  '--dbname',
  '--file',
  '--format',
  '--help',
  '--host',
  '--password',
  '--port',
  '--username',
  '--version',
];

export const assertDumpFlags = (flags: readonly string[]) => {
  for (const [index, flag] of flags.entries()) {
    const label = `dumpFlags[${String(index)}]`;
    const name = String(flag.split('=', 1));

    assertPattern({
      label,
      pattern: FLAG_NAME_PATTERN,
      rule: 'a long flag such as --no-owner or --exclude-table=name',
      value: name,
    });

    if (LINE_BREAK_PATTERN.test(flag)) {
      throw new TypeError(`${label} may not hold a line break or a NUL.`);
    }

    const reserved = RESERVED_DUMP_FLAGS.find((flagName) =>
      flagName.startsWith(name),
    );

    if (reserved !== undefined) {
      throw new TypeError(
        `${label} may not be ${reserved}: the backup sets the output and the connection itself.`,
      );
    }
  }
};
