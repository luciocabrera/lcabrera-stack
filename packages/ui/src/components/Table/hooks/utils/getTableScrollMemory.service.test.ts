import { expect, it } from 'vite-plus/test';

import { getTableScrollMemory } from './getTableScrollMemory.service';

it('gives a router the same memory each time', () => {
  const navigator = {};

  expect(getTableScrollMemory(navigator)).toBe(getTableScrollMemory(navigator));
});

it('gives each router a memory of its own', () => {
  expect(getTableScrollMemory({})).not.toBe(getTableScrollMemory({}));
});
