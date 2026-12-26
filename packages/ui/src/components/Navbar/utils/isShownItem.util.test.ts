import { describe, expect, it } from 'vite-plus/test';

import type { NavbarControlConfig } from '../Navbar.types';

import { isShownItem } from './isShownItem.util';

const HOME: NavbarControlConfig = { label: 'Home', to: '/', type: 'link' };

describe('isShownItem', () => {
  it('shows a link, and a group that has items', () => {
    expect(isShownItem(HOME)).toBe(true);
    expect(
      isShownItem({ id: 'a', items: [HOME], label: 'A', type: 'group' }),
    ).toBe(true);
  });

  it('leaves out a group with no items', () => {
    expect(isShownItem({ id: 'a', items: [], label: 'A', type: 'group' })).toBe(
      false,
    );
  });
});
