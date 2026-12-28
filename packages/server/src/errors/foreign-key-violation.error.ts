import type { PgErrorFields } from './errors.types.ts';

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
      message: 'This change was refused to keep linked records consistent.',
    });
    this.name = 'ForeignKeyViolationError';
  }
}
