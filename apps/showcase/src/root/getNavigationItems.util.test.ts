import { describe, expect, it } from 'vite-plus/test';

import { getNavigationItems } from './getNavigationItems.util';

const readNavigation = (isEvalsDashboardEnabled: boolean) =>
  getNavigationItems({ iconSize: 24, isEvalsDashboardEnabled }).map((item) =>
    item.type === 'group'
      ? {
          id: item.id,
          label: item.label,
          links: item.items.map((link) => [
            link.label,
            'to' in link ? link.to : undefined,
          ]),
        }
      : [item.label, 'to' in item ? item.to : undefined],
  );

const TOP = [
  ['Home', '/'],
  ['Settings', '/settings'],
  {
    id: 'tables',
    label: 'Tables',
    links: [
      ['Car Sales', '/car-sales'],
      ['Car Sales Infinite', '/car-sales-infinite'],
      ['Skill Scores', '/skill-scores'],
      ['Enterprise Orders', '/enterprise-orders'],
      ['Wide All-Types 150', '/wide-alltypes-150'],
    ],
  },
];

describe('getNavigationItems', () => {
  it('groups the table pages and the reference pages', () => {
    expect(readNavigation(false)).toEqual([
      ...TOP,
      {
        id: 'reference',
        label: 'Reference',
        links: [
          ['Agenda', '/agenda'],
          ['Swatches', '/swatches'],
        ],
      },
    ]);
  });

  it('adds Evals after Swatches when the dashboard flag is on', () => {
    expect(readNavigation(true)).toEqual([
      ...TOP,
      {
        id: 'reference',
        label: 'Reference',
        links: [
          ['Agenda', '/agenda'],
          ['Swatches', '/swatches'],
          ['Evals', '/evals'],
        ],
      },
    ]);
  });
});
