import type { ExecutorOptions } from '../db/db.types.ts';
import type { LOGIN_OUTCOMES } from './login-events.constants.ts';

export type LoginEventTable = ExecutorOptions & {
  readonly schema: string;
  readonly table: string;
};

export type LoginEventUserId = number | string;

export type LoginOutcome = (typeof LOGIN_OUTCOMES)[number];
