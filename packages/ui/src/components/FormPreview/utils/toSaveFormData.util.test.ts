import { describe, expect, it } from 'vite-plus/test';

import { toSaveFormData } from './toSaveFormData.util';

const toFormData = (entries: readonly (readonly [string, string])[]) => {
  const formData = new FormData();

  for (const [name, value] of entries) formData.append(name, value);

  return formData;
};

describe('toSaveFormData', () => {
  it('copies every entry when there are no overrides', () => {
    const formData = toFormData([
      ['title', 'Hello'],
      ['tag', 'a'],
      ['tag', 'b'],
    ]);
    const values = toSaveFormData({ formData });

    expect(values).not.toBe(formData);
    expect([...values]).toStrictEqual([
      ['title', 'Hello'],
      ['tag', 'a'],
      ['tag', 'b'],
    ]);
  });

  it('replaces a field the overrides name and adds a field the form lacks', () => {
    expect([
      ...toSaveFormData({
        formData: toFormData([
          ['tag', 'a'],
          ['tag', 'b'],
          ['title', 'Hello'],
        ]),
        overrides: { status: 'published', tag: 'c' },
      }),
    ]).toStrictEqual([
      ['tag', 'c'],
      ['title', 'Hello'],
      ['status', 'published'],
    ]);
  });

  it('does not change the form data it copies', () => {
    const formData = toFormData([['status', 'draft']]);

    toSaveFormData({ formData, overrides: { status: 'published' } });

    expect([...formData]).toStrictEqual([['status', 'draft']]);
  });
});
