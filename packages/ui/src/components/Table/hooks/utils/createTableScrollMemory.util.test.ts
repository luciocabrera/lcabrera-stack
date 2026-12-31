// @vitest-environment jsdom

import type { Location } from 'react-router';

import { afterEach, describe, expect, it } from 'vite-plus/test';

import { createTableScrollMemory } from './createTableScrollMemory.util';

const visitOf = (key: string): Location => ({
  hash: '',
  key,
  mask: undefined,
  pathname: '/list',
  search: '',
  state: undefined,
});

const addBoxes = () => {
  const first = document.createElement('div');
  const second = document.createElement('div');

  document.body.append(first, second);

  return { first, second };
};

afterEach(() => {
  document.body.replaceChildren();
});

describe('createTableScrollMemory', () => {
  it('names equal tables by their order on the page', () => {
    const { first, second } = addBoxes();
    const visit = createTableScrollMemory();
    const later = createTableScrollMemory();
    const one = visit.claimTable({ box: first, signature: 'a' });
    const two = visit.claimTable({ box: second, signature: 'a' });

    expect(one).not.toBe(two);

    expect(later.claimTable({ box: first, signature: 'a' })).toBe(one);
    expect(later.claimTable({ box: second, signature: 'a' })).toBe(two);
  });

  it('gives a table that comes later a name no other has', () => {
    const { first, second } = addBoxes();
    const memory = createTableScrollMemory();
    const below = memory.claimTable({ box: second, signature: 'a' });

    expect(below).toBe('0.0');
    expect(memory.claimTable({ box: first, signature: 'a' })).toBe('0.1');
  });

  it('gives a table that is drawn anew the name it had', () => {
    const { first, second } = addBoxes();
    const memory = createTableScrollMemory();
    const name = memory.claimTable({ box: first, signature: 'a' });

    memory.claimTable({ box: second, signature: 'a' });
    memory.releaseTable(first);

    expect(memory.claimTable({ box: first, signature: 'a' })).toBe(name);
  });

  it('gives a name back when its table goes away, and keeps it for another signature', () => {
    const { first, second } = addBoxes();
    const memory = createTableScrollMemory();
    const name = memory.claimTable({ box: first, signature: 'a' });

    memory.releaseTable(first);

    expect(memory.claimTable({ box: second, signature: 'b' })).not.toBe(name);

    expect(memory.claimTable({ box: second, signature: 'a' })).toBe(name);
  });

  it('reads an offset on a later visit to its entry only', () => {
    const memory = createTableScrollMemory();
    const visit = visitOf('list');
    const saved = { isSettled: true, table: 'table', top: 300 };

    memory.saveOffset({ ...saved, location: visit });

    expect(memory.readOffset({ location: visit, table: 'table' })).toBe(
      undefined,
    );
    expect(
      memory.readOffset({ location: visitOf('other'), table: 'table' }),
    ).toBe(undefined);
    expect(
      memory.readOffset({ location: visitOf('list'), table: 'table' }),
    ).toBe(300);
  });

  it('reads an offset that has not settled in the same visit too', () => {
    const memory = createTableScrollMemory();
    const location = visitOf('list');

    memory.saveOffset({ isSettled: false, location, table: 'table', top: 300 });

    expect(memory.readOffset({ location, table: 'table' })).toBe(300);
  });
});
