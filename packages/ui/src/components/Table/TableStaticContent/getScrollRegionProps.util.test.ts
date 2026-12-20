import { describe, expect, test as it } from 'vite-plus/test';

import { getScrollRegionProps } from './getScrollRegionProps.util';

const fallbackLabel = 'Table rows';

describe('getScrollRegionProps', () => {
  it('makes the scroll area a named region with a Tab stop', () => {
    expect(getScrollRegionProps({ fallbackLabel })).toStrictEqual({
      'aria-label': fallbackLabel,
      'aria-labelledby': undefined,
      role: 'region',
      tabIndex: 0,
    });
  });

  it('prefers the table label, then the title', () => {
    expect(
      getScrollRegionProps({
        fallbackLabel,
        tableProps: { 'aria-label': 'Orders' },
        title: 'Costs',
      })['aria-label'],
    ).toBe('Orders');
    expect(
      getScrollRegionProps({ fallbackLabel, title: 'Costs' })['aria-label'],
    ).toBe('Costs');
  });

  it('passes the table labelledby through', () => {
    expect(
      getScrollRegionProps({
        fallbackLabel,
        tableProps: { 'aria-labelledby': 'heading' },
      })['aria-labelledby'],
    ).toBe('heading');
  });

  it.each([
    { blank: '', kind: 'empty' },
    { blank: '  ', kind: 'whitespace' },
  ])('skips a $kind label and title', ({ blank }) => {
    expect(
      getScrollRegionProps({
        fallbackLabel,
        tableProps: { 'aria-label': blank },
        title: blank,
      })['aria-label'],
    ).toBe(fallbackLabel);
    expect(
      getScrollRegionProps({
        fallbackLabel,
        tableProps: { 'aria-label': blank },
        title: 'Costs',
      })['aria-label'],
    ).toBe('Costs');
  });
});
