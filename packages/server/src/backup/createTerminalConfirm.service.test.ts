import { PassThrough } from 'node:stream';
import { describe, expect, it } from 'vite-plus/test';

import { createTerminalConfirm } from './createTerminalConfirm.service.ts';

describe('createTerminalConfirm', () => {
  it('asks for the word, naming the backup, and answers the line typed', async () => {
    const input = new PassThrough();
    const output = new PassThrough();
    const confirm = createTerminalConfirm({ input, output });
    const answer = confirm({
      name: '2026-12-20T16-30-05-123Z',
      word: 'restore',
    });

    input.write('restore\n');

    await expect(answer).resolves.toBe('restore');
    expect(String(output.read())).toBe(
      'This replaces the database and the backed-up folders with backup 2026-12-20T16-30-05-123Z.\nType "restore" to go on: ',
    );
  });

  it('lets go of the terminal after the answer', async () => {
    const input = new PassThrough();
    const confirm = createTerminalConfirm({ input, output: new PassThrough() });
    const answer = confirm({ name: 'n', word: 'w' });

    input.write('no\n');
    await answer;

    expect(input.listenerCount('data')).toBe(0);
  });
});
