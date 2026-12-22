import { describe, expect, it } from 'vite-plus/test';

import { toPreviewFields } from './toPreviewFields.util';

const toFormData = (entries: readonly (readonly [string, File | string])[]) => {
  const formData = new FormData();

  for (const [name, value] of entries) formData.append(name, value);

  return formData;
};

const fieldNames = { languageFieldName: 'lang', pageFieldName: 'page' };

describe('toPreviewFields', () => {
  it('keeps every text entry in order, repeated names included, then the page and the language', () => {
    expect(
      toPreviewFields({
        ...fieldNames,
        formData: toFormData([
          ['title', 'Hello'],
          ['tag', 'a'],
          ['tag', 'b'],
        ]),
        language: 'nl',
        page: 'home',
      }),
    ).toStrictEqual([
      { key: 'title#0', name: 'title', value: 'Hello' },
      { key: 'tag#0', name: 'tag', value: 'a' },
      { key: 'tag#1', name: 'tag', value: 'b' },
      { key: 'page#0', name: 'page', value: 'home' },
      { key: 'lang#0', name: 'lang', value: 'nl' },
    ]);
  });

  it('gives a field the form already has under the page name its own key', () => {
    expect(
      toPreviewFields({
        ...fieldNames,
        formData: toFormData([['page', 'draft']]),
        language: undefined,
        page: 'home',
      }).map(({ key }) => key),
    ).toStrictEqual(['page#0', 'page#1']);
  });

  it('leaves out file entries', () => {
    const photo = new File(['x'], 'photo.png');

    expect(
      toPreviewFields({
        ...fieldNames,
        formData: toFormData([
          ['photo', photo],
          ['title', 'Hello'],
        ]),
        language: 'en',
        page: 'about',
      }).map(({ name }) => name),
    ).toStrictEqual(['title', 'page', 'lang']);
  });

  it('adds no language field without a language', () => {
    expect(
      toPreviewFields({
        ...fieldNames,
        formData: toFormData([]),
        language: undefined,
        page: 'home',
      }),
    ).toStrictEqual([{ key: 'page#0', name: 'page', value: 'home' }]);
  });

  it('does not change the form data it reads', () => {
    const formData = toFormData([['title', 'Hello']]);

    toPreviewFields({ ...fieldNames, formData, language: 'en', page: 'home' });

    expect([...formData]).toStrictEqual([['title', 'Hello']]);
  });
});
