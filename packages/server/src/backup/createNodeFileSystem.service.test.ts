import { randomUUID } from 'node:crypto';
import * as nodeFiles from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { createNodeFileSystem } from './createNodeFileSystem.service.ts';

const FIXTURES = join(import.meta.dirname, '../testing/fixtures/backup');

const denied = () =>
  Object.assign(new Error('EACCES: permission denied'), { code: 'EACCES' });

describe('createNodeFileSystem', () => {
  const fileSystem = createNodeFileSystem();
  let root = '';

  beforeEach(async () => {
    root = join(tmpdir(), `server-backup-fs-${randomUUID()}`);
    await fileSystem.ensureDirectory(root);
  });

  afterEach(async () => {
    await fileSystem.remove(root);
  });

  it('makes a folder and its parents, again without failing', async () => {
    const path = join(root, 'a', 'b');

    await fileSystem.ensureDirectory(path);
    await fileSystem.ensureDirectory(path);

    await expect(fileSystem.exists(path)).resolves.toBe(true);
  });

  it('makes folders for the owner only', async () => {
    const mkdir = vi.fn(async () => undefined);

    await createNodeFileSystem({ ...nodeFiles, mkdir }).ensureDirectory('/b');

    expect(mkdir).toHaveBeenCalledWith('/b', { mode: 0o700, recursive: true });
  });

  it('tells whether a path exists', async () => {
    await expect(fileSystem.exists(root)).resolves.toBe(true);
    await expect(fileSystem.exists(join(root, 'missing'))).resolves.toBe(false);
  });

  it('lists a folder, and nothing for a missing one', async () => {
    await expect(fileSystem.listDirectory(FIXTURES)).resolves.toContain(
      'tail.txt',
    );
    await expect(
      fileSystem.listDirectory(join(root, 'missing')),
    ).resolves.toEqual([]);
  });

  it('passes on any other failure to read a path', async () => {
    const failing = createNodeFileSystem({
      ...nodeFiles,
      readdir: async () => {
        throw denied();
      },
      stat: async () => {
        throw denied();
      },
    });

    await expect(failing.exists(root)).rejects.toThrow('EACCES');
    await expect(failing.listDirectory(root)).rejects.toThrow('EACCES');
  });

  it('reads the end of a file, or the whole of a short one', async () => {
    const path = join(FIXTURES, 'tail.txt');

    await expect(fileSystem.readTail({ bytes: 4, path })).resolves.toBe('ghij');
    await expect(fileSystem.readTail({ bytes: 100, path })).resolves.toBe(
      'abcdefghij',
    );
    await expect(fileSystem.readText(path)).resolves.toBe('abcdefghij');
  });

  it('closes the file it read the end of, even when reading fails', async () => {
    const close = vi.fn(async () => {});
    const failing = createNodeFileSystem({
      ...nodeFiles,
      open: (async () => ({
        close,
        stat: async () => {
          throw denied();
        },
      })) as unknown as typeof nodeFiles.open,
    });

    await expect(failing.readTail({ bytes: 4, path: '/x' })).rejects.toThrow(
      'EACCES',
    );
    expect(close).toHaveBeenCalledOnce();
  });

  it('copies a folder with its content, refusing to write over one', async () => {
    const from = join(FIXTURES, 'folder');
    const to = join(root, 'to');

    await fileSystem.copyDirectory({ from, to });

    await expect(fileSystem.readText(join(to, 'deep', 'a.txt'))).resolves.toBe(
      'copied',
    );
    await expect(fileSystem.copyDirectory({ from, to })).rejects.toThrow(
      expect.objectContaining({ code: 'ERR_FS_CP_EEXIST' }),
    );
  });

  it('copies with the times kept and nothing overwritten', async () => {
    const cp = vi.fn(async () => {});

    await createNodeFileSystem({ ...nodeFiles, cp }).copyDirectory({
      from: '/a',
      to: '/b',
    });

    expect(cp).toHaveBeenCalledWith('/a', '/b', {
      errorOnExist: true,
      force: false,
      preserveTimestamps: true,
      recursive: true,
    });
  });

  it('renames a folder and removes one with its content, a missing one too', async () => {
    const from = join(root, 'draft');
    const to = join(root, 'final');

    await fileSystem.copyDirectory({
      from: join(FIXTURES, 'folder'),
      to: from,
    });
    await fileSystem.rename({ from, to });

    await expect(fileSystem.exists(from)).resolves.toBe(false);
    await expect(fileSystem.readText(join(to, 'deep', 'a.txt'))).resolves.toBe(
      'copied',
    );

    await fileSystem.remove(to);
    await fileSystem.remove(to);

    await expect(fileSystem.exists(to)).resolves.toBe(false);
  });
});
