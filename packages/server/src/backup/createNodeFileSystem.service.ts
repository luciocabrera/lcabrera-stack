import {
  cp,
  mkdir,
  open,
  readdir,
  readFile,
  rename,
  rm,
  stat,
} from 'node:fs/promises';

import type { BackupFileSystem } from './backup.types.ts';

import { isMissingFileError } from './is-missing-file-error.util.ts';

const NODE_FILE_FUNCTIONS = {
  cp,
  mkdir,
  open,
  readdir,
  readFile,
  rename,
  rm,
  stat,
};

type NodeFileFunctions = typeof NODE_FILE_FUNCTIONS;

export const createNodeFileSystem = (
  files: NodeFileFunctions = NODE_FILE_FUNCTIONS,
): BackupFileSystem => ({
  copyDirectory: ({ from, to }) =>
    files.cp(from, to, {
      errorOnExist: true,
      force: false,
      preserveTimestamps: true,
      recursive: true,
    }),
  ensureDirectory: async (path) => {
    await files.mkdir(path, { mode: 0o700, recursive: true });
  },
  exists: async (path) => {
    try {
      await files.stat(path);
      return true;
    } catch (error) {
      if (isMissingFileError(error)) {
        return false;
      }
      throw error;
    }
  },
  listDirectory: async (path) => {
    try {
      return await files.readdir(path);
    } catch (error) {
      if (isMissingFileError(error)) {
        return [];
      }
      throw error;
    }
  },
  readTail: async ({ bytes, path }) => {
    const file = await files.open(path, 'r');

    try {
      const { size } = await file.stat();
      const length = Math.min(size, bytes);
      const { buffer } = await file.read({
        buffer: Buffer.alloc(length),
        position: size - length,
      });

      return buffer.toString('utf8');
    } finally {
      await file.close();
    }
  },
  readText: (path) => files.readFile(path, 'utf8'),
  remove: (path) => files.rm(path, { force: true, recursive: true }),
  rename: ({ from, to }) => files.rename(from, to),
});
