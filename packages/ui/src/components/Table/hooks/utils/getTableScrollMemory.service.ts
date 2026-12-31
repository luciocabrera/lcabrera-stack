/**
 * The positions outlive the table, which unmounts when the reader leaves. They
 * hang on the router's navigator, so each router has its own and they go with it.
 */

import type { TableScrollMemory } from './createTableScrollMemory.util';

import { createTableScrollMemory } from './createTableScrollMemory.util';

const memories = new WeakMap<object, TableScrollMemory>();

export const getTableScrollMemory = (navigator: object) => {
  const memory = memories.get(navigator) ?? createTableScrollMemory();

  memories.set(navigator, memory);

  return memory;
};
