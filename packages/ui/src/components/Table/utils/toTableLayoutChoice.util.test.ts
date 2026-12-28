import { describe, expect, it } from 'vite-plus/test';

import { toTableLayoutChoice } from './toTableLayoutChoice.util';

describe('toTableLayoutChoice', () => {
  it('keeps the cards of a static layout with their width', () => {
    expect(
      toTableLayoutChoice({
        compactBelow: '48rem',
        compactLayout: 'cards',
        layout: 'static',
        viewMode: 'table',
        viewSwitchKey: 'orders',
      }),
    ).toStrictEqual({
      compactBelow: '48rem',
      compactLayout: 'cards',
      layout: 'static',
      viewMode: 'table',
      viewSwitchKey: 'orders',
    });
  });

  it.each([
    { compactLayout: 'none', layout: 'static' },
    { layout: 'virtual' },
    {},
  ] as const)('keeps only the layout of %o', (props) => {
    expect(toTableLayoutChoice(props)).toStrictEqual({
      layout: props.layout,
    });
  });
});
