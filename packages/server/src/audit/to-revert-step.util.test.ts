import { describe, expect, it } from 'vite-plus/test';

import type { LaterEntry } from './read-later-entries.util.ts';

import { toRevertStep } from './to-revert-step.util.ts';

const row = {
  before: { name: 'a', tags: ['x'] },
  didExist: true,
  doesExist: true,
  lastEntryId: 'e1',
  redacted: [],
  rowKey: { id: 1 },
  table: 'items',
};
const place = { rowKey: { id: 1 }, table: 'items' };
const touched = (...columns: readonly string[]): LaterEntry => ({
  action: 'update',
  columns,
});

describe('toRevertStep', () => {
  it('updates only the columns that differ', () => {
    expect(
      toRevertStep({
        current: { name: 'b', stock: 3, tags: ['x'] },
        later: [],
        row,
      }),
    ).toEqual({
      step: {
        action: 'update',
        current: { name: 'b' },
        hasChangedSince: false,
        target: { name: 'a' },
        ...place,
      },
    });
  });

  it.each<{
    readonly expected: boolean;
    readonly later: readonly LaterEntry[];
  }>([
    { expected: false, later: [touched('stock', 'tags')] },
    { expected: true, later: [touched('stock'), touched('stock', 'name')] },
    { expected: true, later: [{ action: 'delete', columns: [] }] },
  ])('says $expected about an update after $later', ({ expected, later }) => {
    expect(
      toRevertStep({ current: { name: 'b', tags: ['x'] }, later, row }),
    ).toMatchObject({ step: { hasChangedSince: expected } });
  });

  it('has no step for a row that is as it was', () => {
    expect(toRevertStep({ current: row.before, later: [], row })).toEqual({
      step: undefined,
    });
  });

  it.each([
    { expected: false, later: [] },
    { expected: true, later: [touched('stock')] },
  ])('deletes a row that was added', ({ expected, later }) => {
    expect(
      toRevertStep({
        current: { id: 1 },
        later,
        row: { ...row, didExist: false },
      }),
    ).toEqual({
      step: {
        action: 'delete',
        current: { id: 1 },
        hasChangedSince: expected,
        ...place,
      },
    });
  });

  it('inserts a row that was deleted', () => {
    expect(
      toRevertStep({
        current: undefined,
        later: [],
        row: { ...row, doesExist: false },
      }),
    ).toEqual({
      step: {
        action: 'insert',
        hasChangedSince: false,
        target: row.before,
        ...place,
      },
    });
  });

  it('refuses a row that is gone and one that is back', () => {
    expect(toRevertStep({ current: undefined, later: [], row })).toEqual({
      refusal: { reason: 'row-missing', ...place },
    });
    expect(
      toRevertStep({
        current: {},
        later: [],
        row: { ...row, doesExist: false },
      }),
    ).toEqual({ refusal: { reason: 'row-exists', ...place } });
  });
});
