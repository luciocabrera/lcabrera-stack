import { describe, expect, it } from 'vite-plus/test';

import { readVisits } from './readVisits.util';

describe('readVisits', () => {
  it('gives the visits from the one asked for', () => {
    expect(readVisits({ limit: 1, skip: 27 })).toStrictEqual({
      data: [
        {
          customer: 'Robin de Vries',
          day: '2027-01-28',
          end: '15:45',
          id: 28,
          notes: '',
          phone: '555-0101',
          price: 35,
          start: '15:00',
          status: 'Planned',
          work: 'Look at a violin',
        },
      ],
      total: 30,
    });
  });

  it.each([
    { ids: [29, 30], skip: 28 },
    { ids: [], skip: 30 },
    { ids: [], skip: 40 },
  ])('stops at the last visit when $skip are skipped', ({ ids, skip }) => {
    expect(
      readVisits({ limit: 20, skip }).data.map(({ id }) => id),
    ).toStrictEqual(ids);
  });
});
