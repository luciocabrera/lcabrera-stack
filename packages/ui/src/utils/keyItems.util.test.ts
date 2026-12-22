import { describe, expect, it } from 'vite-plus/test';

import { keyItems } from './keyItems.util';

describe('keyItems', () => {
  it('keys each item by its text and occurrence, keeping its position', () => {
    expect(
      keyItems({ items: ['Open', 'Save', 'Open'], toText: (text) => text }),
    ).toStrictEqual([
      { index: 0, item: 'Open', key: '1:Open' },
      { index: 1, item: 'Save', key: '1:Save' },
      { index: 2, item: 'Open', key: '2:Open' },
    ]);
  });

  it('reads the text an item is keyed by', () => {
    const first = { question: 'Why?' };
    const second = { question: 'Why?' };

    expect(
      keyItems({ items: [first, second], toText: ({ question }) => question }),
    ).toStrictEqual([
      { index: 0, item: first, key: '1:Why?' },
      { index: 1, item: second, key: '2:Why?' },
    ]);
  });

  it('keys nothing when there is no item', () => {
    expect(keyItems({ items: [], toText: String })).toStrictEqual([]);
  });

  it('keys description items by their term, and repeated terms apart', () => {
    const items = [
      { term: 'Owner', value: 'A' },
      { term: 'Runs', value: 'B' },
      { term: 'Owner', value: 'C' },
    ];

    expect(
      keyItems({ items, toText: ({ term }) => term }).map(({ key }) => key),
    ).toStrictEqual(['1:Owner', '1:Runs', '2:Owner']);
  });

  it('cannot collide with a text that looks like a generated key', () => {
    const keys = keyItems({
      items: ['a', 'a', '2:a'],
      toText: String,
    }).map(({ key }) => key);

    expect(new Set(keys).size).toBe(3);
  });
});
