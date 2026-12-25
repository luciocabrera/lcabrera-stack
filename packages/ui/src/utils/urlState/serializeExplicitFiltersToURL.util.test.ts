import { describe, expect, it } from 'vite-plus/test';

import { serializeExplicitFiltersToURL } from './serializeExplicitFiltersToURL.util';
import { serializeFiltersToURL } from './serializeFiltersToURL.util';

describe('serializeExplicitFiltersToURL', () => {
  it('writes the empty envelope for no filters, where the plain writer drops the param', () => {
    expect(serializeExplicitFiltersToURL({})).toBe('{}');
    expect(serializeFiltersToURL({})).toBeUndefined();
  });

  it('writes filters exactly as the plain writer does', () => {
    const filters = {
      name: { operator: 'contains', type: 'text', value: 'ann' },
      status: { operator: 'equals', type: 'select', values: ['open'] },
    } as const;

    expect(serializeExplicitFiltersToURL(filters)).toBe(
      serializeFiltersToURL(filters),
    );
  });
});
