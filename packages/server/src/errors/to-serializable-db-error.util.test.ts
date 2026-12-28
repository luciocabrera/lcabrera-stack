import { describe, expect, it } from 'vite-plus/test';

import { ForeignKeyViolationError } from './foreign-key-violation.error.ts';
import { GroupingRefusedError } from './grouping-refused.error.ts';
import { PersistenceError } from './persistence.error.ts';
import { QueryCanceledError } from './query-canceled.error.ts';
import { QueryRefusedError } from './query-refused.error.ts';
import { toSerializableDbError } from './to-serializable-db-error.util.ts';

describe('toSerializableDbError', () => {
  it('maps a grouping refusal through its fixed sentence, keeping a vetted column and the bound', () => {
    expect(
      toSerializableDbError(
        new GroupingRefusedError({
          column: 'city',
          estimatedRows: 120_000,
          message: 'This grouping is estimated to return 120000 rows.',
          reason: 'estimate-too-large',
        }),
      ),
    ).toStrictEqual({
      column: 'city',
      estimatedRows: 120_000,
      kind: 'grouping-refused',
      message:
        'This grouping is estimated to return more rows than the read allows. Group by fewer columns or filter the rows down.',
      reason: 'estimate-too-large',
    });
  });

  it('serialises a grouping refusal of an unlisted column without naming it', () => {
    const mapped = toSerializableDbError(
      new GroupingRefusedError({
        column: 'hidden_note',
        message:
          'Column "hidden_note" is not in the allowed list for this query.',
        reason: 'unknown-column',
      }),
    );

    expect(mapped).toMatchObject({
      kind: 'grouping-refused',
      reason: 'unknown-column',
    });
    expect(JSON.stringify(mapped)).not.toContain('hidden_note');
  });

  it('maps a refused query to its reason and a fixed message that omits the column', () => {
    const mapped = toSerializableDbError(
      new QueryRefusedError({
        column: 'hidden_note',
        message:
          'Column "hidden_note" is not in the allowed list for this query.',
        reason: 'column-not-allowed',
      }),
    );

    expect(mapped).toStrictEqual({
      kind: 'query-refused',
      message: 'The request named a column this query does not allow.',
      reason: 'column-not-allowed',
    });
    expect(JSON.stringify(mapped)).not.toContain('hidden_note');
  });

  it('maps a refused keyset cursor without naming the unique column', () => {
    const mapped = toSerializableDbError(
      new QueryRefusedError({
        column: 'row_key',
        message: 'Keyset cursor has no value for its unique column "row_key".',
        reason: 'keyset-unique-value-missing',
      }),
    );

    expect(mapped).toMatchObject({
      kind: 'query-refused',
      reason: 'keyset-unique-value-missing',
    });
    expect(JSON.stringify(mapped)).not.toContain('row_key');
  });

  it('maps a grouping refusal to grouping-refused, not to the query-refused base', () => {
    expect(
      toSerializableDbError(
        new GroupingRefusedError({ message: 'no keys', reason: 'no-keys' }),
      ),
    ).toMatchObject({ kind: 'grouping-refused', reason: 'no-keys' });
  });

  it('says nothing about a base refusal carrying a grouping reason it has no sentence for', () => {
    expect(
      toSerializableDbError(
        new QueryRefusedError({
          column: 'hidden_note',
          message: 'refused hidden_note',
          reason: 'unknown-column',
        }),
      ),
    ).toStrictEqual({
      kind: 'unexpected',
      message: 'The request could not be completed.',
    });
  });

  it('maps a cancellation before the PersistenceError it extends', () => {
    expect(
      toSerializableDbError(
        new QueryCanceledError({ cause: undefined, fields: { code: '57014' } }),
      ),
    ).toEqual({
      kind: 'db-canceled',
      message:
        'The database stopped the query before it finished. Narrow it and try again.',
    });
  });

  it('maps a translated driver failure with its SQLSTATE', () => {
    expect(
      toSerializableDbError(
        new ForeignKeyViolationError({
          cause: undefined,
          fields: { code: '23503', constraint: 'orders_customer_id_fkey' },
        }),
      ),
    ).toMatchObject({ code: '23503', kind: 'db-failed' });
  });

  it('maps a RESTRICT refusal without saying a record is missing', () => {
    expect(
      toSerializableDbError(
        new ForeignKeyViolationError({
          cause: undefined,
          fields: { code: '23001', constraint: 'orders_customer_id_fkey' },
        }),
      ),
    ).toEqual({
      code: '23001',
      kind: 'db-failed',
      message: 'The database rejected the operation.',
    });
  });

  it('says nothing about an untranslated throw', () => {
    const mapped = toSerializableDbError(
      new Error('relation "orders" does not exist at character 15'),
    );

    expect(mapped).toEqual({
      kind: 'unexpected',
      message: 'The request could not be completed.',
    });
    expect(JSON.stringify(mapped)).not.toContain('orders');
  });

  it('produces plain data that survives a structured clone unchanged', () => {
    const mapped = toSerializableDbError(
      new GroupingRefusedError({
        column: 'city',
        message: 'refused',
        reason: 'column-not-groupable',
      }),
    );

    expect(structuredClone(mapped)).toEqual(mapped);
    expect(Object.getPrototypeOf(mapped)).toBe(Object.prototype);
  });

  it('recovers the message the class hides behind a non-enumerable property', () => {
    const error = new PersistenceError({
      cause: undefined,
      fields: { code: '42703' },
    });

    expect(Object.prototype.propertyIsEnumerable.call(error, 'message')).toBe(
      false,
    );
    expect(Object.keys(error)).not.toContain('message');

    const mapped = toSerializableDbError(error);

    expect(Object.keys(mapped)).toContain('message');
    expect(mapped.message).toBe('The database rejected the operation.');
  });
});
