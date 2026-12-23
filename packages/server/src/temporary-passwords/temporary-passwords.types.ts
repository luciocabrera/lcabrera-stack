import type { ExecutorOptions } from '../db/db.types.ts';

export type TemporaryPasswordId = number | string;

export type TemporaryPasswordPurpose = 'first' | 'reset';

export type TemporaryPasswordShape = {
  /** How many random digits follow the two words; 4 by default. */
  readonly digits?: number;
  /** The words to draw two from, each with the same chance; the package's own list by default. */
  readonly words?: readonly string[];
};

export type TemporaryPasswordTable = ExecutorOptions & {
  readonly schema: string;
  readonly table: string;
};

export type TemporaryPasswordUserId = number | string;
