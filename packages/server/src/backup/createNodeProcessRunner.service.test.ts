import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import { createNodeFileSystem } from './createNodeFileSystem.service.ts';
import { createNodeProcessRunner } from './createNodeProcessRunner.service.ts';
import { ProcessFailedError } from './process-failed.error.ts';

const FIXTURES = join(import.meta.dirname, '../testing/fixtures/backup');
const node = process.execPath;

describe('createNodeProcessRunner', () => {
  const fileSystem = createNodeFileSystem();
  const runProcess = createNodeProcessRunner();
  let root = '';

  beforeEach(async () => {
    root = join(tmpdir(), `server-backup-run-${randomUUID()}`);
    await fileSystem.ensureDirectory(root);
  });

  afterEach(async () => {
    await fileSystem.remove(root);
  });

  it('passes each argument as it is, with no shell to read it', async () => {
    const stdoutFile = join(root, 'out.txt');

    await runProcess({
      args: ['-e', 'process.stdout.write(process.argv[1])', 'a b; $(exit 1)'],
      command: node,
      env: {},
      stdoutFile,
    });

    await expect(fileSystem.readText(stdoutFile)).resolves.toBe(
      'a b; $(exit 1)',
    );
  });

  it('writes the standard output to a new file only the owner can read', async () => {
    const stdoutFile = join(root, 'out.txt');
    const modeFile = join(root, 'mode.txt');

    await runProcess({ args: ['-e', ''], command: node, env: {}, stdoutFile });
    await runProcess({
      args: [
        '-e',
        "process.stdout.write((require('node:fs').statSync(process.argv[1]).mode & 0o777).toString(8))",
        stdoutFile,
      ],
      command: node,
      env: {},
      stdoutFile: modeFile,
    });

    await expect(fileSystem.readText(modeFile)).resolves.toBe('600');
  });

  it('never writes over an existing file', async () => {
    const stdoutFile = join(root, 'out.txt');

    await runProcess({
      args: ['-e', "process.stdout.write('first')"],
      command: node,
      env: {},
      stdoutFile,
    });

    await expect(
      runProcess({
        args: ['-e', "process.stdout.write('second')"],
        command: node,
        env: {},
        stdoutFile,
      }),
    ).rejects.toThrow(expect.objectContaining({ code: 'EEXIST' }));
    await expect(fileSystem.readText(stdoutFile)).resolves.toBe('first');
  });

  it('reads the standard input from a file, with the added variables, in the folder', async () => {
    const stdoutFile = join(root, 'out.txt');

    await runProcess({
      args: [
        '-e',
        "let t='';process.stdin.on('data',(d)=>{t+=d}).on('end',()=>{process.stdout.write([t,process.env.BACKUP_TEST_VALUE,process.cwd()].join('|'))})",
      ],
      command: node,
      cwd: root,
      env: { BACKUP_TEST_VALUE: 'added' },
      stdinFile: join(FIXTURES, 'tail.txt'),
      stdoutFile,
    });

    await expect(fileSystem.readText(stdoutFile)).resolves.toBe(
      `abcdefghij|added|${root}`,
    );
  });

  it('keeps the environment it inherits', async () => {
    const stdoutFile = join(root, 'out.txt');

    await runProcess({
      args: ['-e', 'process.stdout.write(String(process.env.PATH))'],
      command: node,
      env: {},
      stdoutFile,
    });

    await expect(fileSystem.readText(stdoutFile)).resolves.toBe(
      String(process.env.PATH),
    );
  });

  it('fails with the exit code of the command', async () => {
    await expect(
      runProcess({ args: ['-e', 'process.exit(3)'], command: node, env: {} }),
    ).rejects.toThrow(
      new ProcessFailedError({ command: node, exitCode: 3, signal: null }),
    );
  });

  it('fails with the signal that stopped the command', async () => {
    await expect(
      runProcess({
        args: ['-e', "process.kill(process.pid, 'SIGTERM')"],
        command: node,
        env: {},
      }),
    ).rejects.toThrow(
      new ProcessFailedError({
        command: node,
        exitCode: null,
        signal: 'SIGTERM',
      }),
    );
  });

  it('fails when the command does not exist, and runs no shell', async () => {
    await expect(
      runProcess({ args: [], command: 'echo started; true', env: {} }),
    ).rejects.toThrow(expect.objectContaining({ code: 'ENOENT' }));
  });

  it('closes the files it opened when the command fails', async () => {
    const closed: string[] = [];
    const failing = createNodeProcessRunner({
      open: (async (path: string) => ({
        close: async () => {
          closed.push(path);
        },
        fd: 'ignore',
      })) as never,
      spawn: (() => {
        throw new Error('spawn failed');
      }) as never,
    });

    await expect(
      failing({
        args: [],
        command: node,
        env: {},
        stdinFile: '/in',
        stdoutFile: '/out',
      }),
    ).rejects.toThrow('spawn failed');
    expect(closed).toEqual(['/out', '/in']);
  });
});
