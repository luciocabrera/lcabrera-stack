import { isValidElement } from 'react';
import { describe, expect, it } from 'vite-plus/test';

import { markTranslations } from './markTranslations.util';

describe('markTranslations', () => {
  it('marks plain texts, texts with a value and option texts', () => {
    const { charts, common, pinSideOptions } = markTranslations();

    expect([
      common.accept,
      charts.settings('Sales'),
      pinSideOptions.left.label,
    ]).toStrictEqual(['«Accept»', '«Settings for Sales»', '«Pin to the left»']);
  });

  it('leaves a text that is an element as it is', () => {
    expect(isValidElement(markTranslations().pinning.sidePrompt('Price'))).toBe(
      true,
    );
  });
});
