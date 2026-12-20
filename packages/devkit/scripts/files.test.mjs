import { mkdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, test } from 'vite-plus/test';

import { scratchDirectories } from './create-fixtures.mjs';
import { readFilesUnder } from './files.mjs';

const scratch = scratchDirectories('devkit-files-');

afterEach(() => {
  scratch.drain();
});

describe('readFilesUnder', () => {
  test('reads a linked file, and follows no linked directory', () => {
    const root = scratch.make();
    mkdirSync(join(root, 'real'));
    writeFileSync(join(root, 'real', 'a.md'), 'a');
    symlinkSync('real', join(root, 'linked'));
    symlinkSync('gone', join(root, 'dangling'));
    symlinkSync(join('real', 'a.md'), join(root, 'b.md'));

    expect(
      readFilesUnder({ directory: root, root }).map(({ path }) => path),
    ).toEqual(['b.md', 'real/a.md']);
  });
});
