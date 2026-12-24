import { describe, expect, it } from 'vite-plus/test';

import type { SortingState } from '#ui/components/Table';

import { serializeSortingToURL } from './serializeSortingToURL.util';

const parseSerialized = (result: string | undefined) => {
  if (typeof result !== 'string') {
    throw new TypeError('expected serialize to return a JSON string');
  }
  return JSON.parse(result) as Record<string, unknown>;
};

describe('serializeSortingToURL', () => {
  it('returns undefined for empty sorting', () => {
    expect(serializeSortingToURL({ sorting: [] })).toBeUndefined();
  });

  it('serializes a single sort entry', () => {
    const result = serializeSortingToURL({
      sorting: [{ columnKey: 'name', direction: 'asc' }],
    });
    const parsed = parseSerialized(result);
    expect(parsed.name).toBe('asc');
  });

  it('serializes multiple sort entries', () => {
    const result = serializeSortingToURL({
      sorting: [
        { columnKey: 'name', direction: 'asc' },
        { columnKey: 'age', direction: 'desc' },
      ],
    });
    const parsed = parseSerialized(result);
    expect(parsed.name).toBe('asc');
    expect(parsed.age).toBe('desc');
  });

  it('returns undefined when all entries have undefined direction', () => {
    const result = serializeSortingToURL({
      sorting: [{ columnKey: 'name', direction: undefined }],
    });
    expect(result).toBeUndefined();
  });

  it('keeps a __proto__ column key rather than dropping that one entry', () => {
    const result = serializeSortingToURL({
      sorting: [
        { columnKey: '__proto__', direction: 'asc' },
        { columnKey: 'name', direction: 'desc' },
      ],
    });

    expect(result).toBe('{"__proto__":"asc","name":"desc"}');
  });

  it('writes the empty envelope for no sorting when asked to keep it', () => {
    expect(serializeSortingToURL({ keepWhenEmpty: true, sorting: [] })).toBe(
      '{}',
    );
    expect(
      serializeSortingToURL({
        keepWhenEmpty: true,
        sorting: [{ columnKey: 'name', direction: undefined }],
      }),
    ).toBe('{}');
  });

  it('serializes a non-empty sorting the same whether or not it keeps empty', () => {
    const sorting: SortingState = [{ columnKey: 'name', direction: 'asc' }];

    expect(serializeSortingToURL({ keepWhenEmpty: true, sorting })).toBe(
      serializeSortingToURL({ sorting }),
    );
  });
});
