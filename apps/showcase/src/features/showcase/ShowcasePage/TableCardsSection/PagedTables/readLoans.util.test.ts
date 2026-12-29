import { describe, expect, it } from 'vite-plus/test';

import { readLoans } from './readLoans.util';

describe('readLoans', () => {
  it('gives the loans from the one asked for', () => {
    expect(readLoans({ limit: 2, skip: 28 })).toStrictEqual({
      data: [
        {
          borrower: 'Sam Okafor',
          dueOn: '2027-01-01',
          id: 29,
          shelf: 'History',
          title: 'Book 29',
        },
        {
          borrower: 'Alex Moreau',
          dueOn: '2027-01-02',
          id: 30,
          shelf: 'Travel',
          title: 'Book 30',
        },
      ],
      total: 50,
    });
  });

  it.each([
    { ids: [49, 50], skip: 48 },
    { ids: [], skip: 50 },
    { ids: [], skip: 60 },
  ])('stops at the last loan when $skip are skipped', ({ ids, skip }) => {
    expect(
      readLoans({ limit: 20, skip }).data.map(({ id }) => id),
    ).toStrictEqual(ids);
  });
});
