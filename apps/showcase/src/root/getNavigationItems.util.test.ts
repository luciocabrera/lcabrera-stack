import { describe, expect, it } from 'vite-plus/test';

import { getNavigationItems } from './getNavigationItems.util';

const readItems = (isEvalsDashboardEnabled: boolean) =>
  getNavigationItems({ iconSize: 24, isEvalsDashboardEnabled }).flatMap(
    (item) => (item.type === 'group' ? item.items : [item]),
  );

describe('getNavigationItems', () => {
  it('lists Evals after Swatches when the dashboard flag is on', () => {
    const items = readItems(true);
    const names = items.map((item) => item.label);

    expect(names.indexOf('Evals')).toBe(names.indexOf('Swatches') + 1);
    expect(items.find((item) => item.label === 'Evals')).toMatchObject({
      to: '/evals',
      type: 'link',
    });
  });

  it('leaves Evals out when the dashboard flag is off', () => {
    expect(readItems(false).map((item) => item.label)).not.toContain('Evals');
  });

  it('links to the swatches', () => {
    expect(readItems(false)).toContainEqual(
      expect.objectContaining({
        label: 'Swatches',
        to: '/swatches',
        type: 'link',
      }),
    );
  });

  it('groups the table pages and the reference pages', () => {
    const groups = getNavigationItems({
      iconSize: 24,
      isEvalsDashboardEnabled: false,
    }).filter((item) => item.type === 'group');

    expect(groups.map((group) => group.id)).toEqual(['tables', 'reference']);
  });
});
