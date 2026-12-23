/**
 * Backup dependencies held in memory, for a suite that checks what the backup steps do
 * without a disk or a Postgres: a file system that records each change it makes, a
 * process runner that records each call and answers through `onRun`, and a fixed clock.
 */

import { dirname } from 'node:path';

import type {
  BackupDependencies,
  BackupFileSystem,
  RunProcessArgs,
} from '../backup/backup.types.ts';

type Entry =
  | { readonly kind: 'directory' }
  | { readonly kind: 'file'; readonly text: string };

type FakeBackupDependenciesArgs = {
  readonly env?: Readonly<Record<string, string | undefined>>;
  readonly now?: () => Date;
  readonly onRun?: (args: FakeRunArgs) => Promise<void> | void;
};

type FakeRunArgs = {
  readonly call: RunProcessArgs;
  readonly writeFile: (args: WriteFileArgs) => void;
};

type WriteFileArgs = {
  readonly path: string;
  readonly text: string;
};

export const COMPLETE_DUMP =
  'CREATE TABLE t ();\n--\n-- PostgreSQL database dump complete\n--\n\n\\unrestrict key\n';

const toMissing = (path: string) =>
  Object.assign(new Error(`ENOENT: no such file or directory, '${path}'`), {
    code: 'ENOENT',
  });

const isInside = ({
  path,
  root,
}: {
  readonly path: string;
  readonly root: string;
}) => path === root || path.startsWith(`${root}/`);

export const createFakeBackupDependencies = ({
  env = {},
  now = () => new Date('2026-12-20T16:30:05.123Z'),
  onRun = ({ call, writeFile }) => {
    if (call.stdoutFile !== undefined) {
      writeFile({ path: call.stdoutFile, text: COMPLETE_DUMP });
    }
  },
}: FakeBackupDependenciesArgs = {}) => {
  const entries = new Map<string, Entry>();
  const events: string[] = [];
  const runs: RunProcessArgs[] = [];

  const ensureDirectory = (path: string) => {
    if (path === dirname(path)) {
      return;
    }

    ensureDirectory(dirname(path));
    entries.set(path, { kind: 'directory' });
  };

  const writeFile = ({ path, text }: WriteFileArgs) => {
    ensureDirectory(dirname(path));
    entries.set(path, { kind: 'file', text });
  };

  const readFile = (path: string) => {
    const entry = entries.get(path);

    if (entry?.kind !== 'file') {
      throw toMissing(path);
    }

    return entry.text;
  };

  const under = (root: string) =>
    entries
      .entries()
      .filter(([path]) => isInside({ path, root }))
      .toArray();

  const move = ({
    from,
    isCopy,
    to,
  }: {
    readonly from: string;
    readonly isCopy: boolean;
    readonly to: string;
  }) => {
    if (!entries.has(from)) {
      throw toMissing(from);
    }

    if (entries.has(to)) {
      throw new Error(`EEXIST: ${to}`);
    }

    const moved = under(from);

    ensureDirectory(dirname(to));

    for (const [path, entry] of moved) {
      if (!isCopy) {
        entries.delete(path);
      }
      entries.set(`${to}${path.slice(from.length)}`, entry);
    }
  };

  const fileSystem: BackupFileSystem = {
    copyDirectory: async ({ from, to }) => {
      events.push(`copy ${from} -> ${to}`);
      move({ from, isCopy: true, to });
    },
    ensureDirectory: async (path) => {
      events.push(`mkdir ${path}`);
      ensureDirectory(path);
    },
    exists: async (path) => entries.has(path),
    listDirectory: async (path) =>
      entries
        .keys()
        .filter((entry) => entry.startsWith(`${path}/`))
        .map((entry) => entry.slice(path.length + 1))
        .filter((name) => !name.includes('/'))
        .toArray(),
    readTail: async ({ bytes, path }) => readFile(path).slice(-bytes),
    readText: async (path) => readFile(path),
    remove: async (path) => {
      events.push(`remove ${path}`);
      for (const [entry] of under(path)) {
        entries.delete(entry);
      }
    },
    rename: async ({ from, to }) => {
      events.push(`rename ${from} -> ${to}`);
      move({ from, isCopy: false, to });
    },
  };

  const dependencies: BackupDependencies = {
    env,
    fileSystem,
    now,
    runProcess: async (call) => {
      runs.push(call);
      events.push(`run ${call.command} ${call.args.join(' ')}`);
      await onRun({ call, writeFile });
    },
  };

  return {
    dependencies,
    events,
    paths: () =>
      entries
        .keys()
        .toArray()
        .toSorted((left, right) => left.localeCompare(right)),
    readFile,
    runs,
    writeFile,
  };
};
