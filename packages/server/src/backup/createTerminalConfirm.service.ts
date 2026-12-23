import { createInterface } from 'node:readline/promises';

import type { ConfirmRestoreArgs } from './backup.types.ts';

type CreateTerminalConfirmArgs = {
  readonly input: NodeJS.ReadableStream;
  readonly output: NodeJS.WritableStream;
};

export const createTerminalConfirm =
  ({ input, output }: CreateTerminalConfirmArgs) =>
  async ({ name, word }: ConfirmRestoreArgs) => {
    const terminal = createInterface({ input, output });

    try {
      return await terminal.question(
        `This replaces the database and the backed-up folders with backup ${name}.\nType "${word}" to go on: `,
      );
    } finally {
      terminal.close();
    }
  };
