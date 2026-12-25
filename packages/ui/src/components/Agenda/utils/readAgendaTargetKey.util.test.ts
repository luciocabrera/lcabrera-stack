// @vitest-environment jsdom

import { describe, expect, it } from 'vite-plus/test';

import { readAgendaTargetKey } from './readAgendaTargetKey.util';

describe('readAgendaTargetKey', () => {
  it.each([
    { attribute: 'a/9:00', expected: 'a/9:00' },
    { attribute: undefined, expected: undefined },
  ])('reads $expected from an element', ({ attribute, expected }) => {
    const element = document.createElement('button');

    if (attribute !== undefined) {
      element.dataset.agendaTarget = attribute;
    }

    expect(readAgendaTargetKey(element)).toBe(expected);
  });

  it('reads nothing from a target that is not an element', () => {
    expect(readAgendaTargetKey(new EventTarget())).toBeUndefined();
  });
});
