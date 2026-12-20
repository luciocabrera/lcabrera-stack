import { describe, expect, it } from 'vite-plus/test';

import { resolveVirtualSelectChange } from './resolveVirtualSelectChange.util';

const identity = (label: string) => label;

describe('resolveVirtualSelectChange', () => {
  it('returns single-mode new value and requests close', () => {
    const result = resolveVirtualSelectChange({
      filter: { type: 'select', values: ['b'] },
      getValueFromLabel: identity,
      mode: 'single',
      selected: [],
    });

    expect(result.nextSelected).toEqual(['b']);
    expect(result.shouldCloseDropdown).toBe(true);
  });

  it('replaces the value in single mode when another one joins it', () => {
    const result = resolveVirtualSelectChange({
      filter: { type: 'select', values: ['a', 'b'] },
      getValueFromLabel: identity,
      mode: 'single',
      selected: ['a'],
    });

    expect(result.nextSelected).toEqual(['b']);
  });

  it('keeps the value in single mode when it is picked again', () => {
    const result = resolveVirtualSelectChange({
      filter: { type: 'select', values: ['a'] },
      getValueFromLabel: identity,
      mode: 'single',
      selected: ['a'],
    });

    expect(result.nextSelected).toEqual(['a']);
    expect(result.shouldCloseDropdown).toBe(true);
  });

  it('empties a single-mode selection when the empty value is picked', () => {
    const result = resolveVirtualSelectChange({
      filter: { type: 'select', values: ['a', ''] },
      getValueFromLabel: identity,
      mode: 'single',
      selected: ['a'],
    });

    expect(result.nextSelected).toEqual([]);
  });

  it('returns empty selection in single mode when the value is taken out', () => {
    const result = resolveVirtualSelectChange({
      filter: { type: 'select', values: [] },
      getValueFromLabel: identity,
      mode: 'single',
      selected: ['a'],
    });

    expect(result.nextSelected).toEqual([]);
    expect(result.shouldCloseDropdown).toBe(true);
  });

  it('returns multi-mode selection without closing the dropdown', () => {
    const result = resolveVirtualSelectChange({
      filter: { type: 'multiSelect', values: ['a', 'b'] },
      getValueFromLabel: identity,
      mode: 'multi',
      selected: ['a'],
    });

    expect(result.nextSelected).toEqual(['a', 'b']);
    expect(result.shouldCloseDropdown).toBe(false);
  });

  it('maps display labels back to values via getValueFromLabel', () => {
    const result = resolveVirtualSelectChange({
      filter: { type: 'multiSelect', values: ['Banana'] },
      getValueFromLabel: (label) => (label === 'Banana' ? 'b' : label),
      mode: 'multi',
      selected: [],
    });

    expect(result.nextSelected).toEqual(['b']);
  });
});
