import type { PgErrorFields } from './errors.types.ts';

import { SQLSTATE_RESTRICT_VIOLATION } from './errors.constants.ts';
import { PersistenceError } from './persistence.error.ts';

type ForeignKeyViolationErrorArgs = {
  readonly cause: unknown;
  readonly fields: PgErrorFields;
};

export class ForeignKeyViolationError extends PersistenceError {
  public constructor({ cause, fields }: ForeignKeyViolationErrorArgs) {
    super({
      cause,
      fields,
      ...(fields.code !== SQLSTATE_RESTRICT_VIOLATION && {
        message: 'A referenced record does not exist.',
      }),
    });
    this.name = 'ForeignKeyViolationError';
  }
}
