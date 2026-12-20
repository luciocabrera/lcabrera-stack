import { describe, expect, it } from 'vite-plus/test';

import { resolveTriggerKeyAction } from './resolveTriggerKeyAction.util';

const base = { hasClearableValue: false, isNativeButton: false, isOpen: false };

describe('resolveTriggerKeyAction', () => {
  it.each([
    { expected: 'toggle', key: 'Enter' },
    { expected: 'toggle', key: ' ' },
    { expected: undefined, isNativeButton: true, key: 'Enter' },
    { expected: undefined, isNativeButton: true, key: ' ' },
    { expected: 'toggle', key: 'ArrowDown' },
    { expected: 'toggle', key: 'ArrowUp' },
    { expected: 'focusSearch', isOpen: true, key: 'ArrowDown' },
    { expected: 'focusSearch', isOpen: true, key: 'ArrowUp' },
    { expected: 'clear', hasClearableValue: true, key: 'Delete' },
    { expected: 'clear', hasClearableValue: true, key: 'Backspace' },
    { expected: undefined, key: 'Delete' },
    { expected: undefined, key: 'Backspace' },
    { expected: undefined, hasClearableValue: true, key: 'Escape' },
  ])('resolves %o', ({ expected, ...args }) => {
    expect(resolveTriggerKeyAction({ ...base, ...args })).toBe(expected);
  });
});
