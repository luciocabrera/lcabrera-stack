import { describe, expect, it } from 'vite-plus/test';

import { hasTableCorner } from './hasTableCorner.util';
import { resolveTablePresentation } from './resolveTablePresentation.util';

const NO_TITLE_BAR = resolveTablePresentation({
  compactLayout: 'cards',
  features: { toolbar: false },
  layout: 'static',
  viewSwitchKey: 'orders',
});

describe('hasTableCorner', () => {
  it('is true for a static table with views and no title bar', () => {
    expect(hasTableCorner(NO_TITLE_BAR)).toBe(true);
  });

  it.each([
    { layout: 'virtual' as const },
    { viewSwitchKey: undefined },
    { features: { ...NO_TITLE_BAR.features, toolbar: true } },
  ])('is false with %o', (change) => {
    expect(hasTableCorner({ ...NO_TITLE_BAR, ...change })).toBe(false);
  });
});
