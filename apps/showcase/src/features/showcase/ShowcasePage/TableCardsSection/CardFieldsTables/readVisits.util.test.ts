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
      total: 32,
    });
  });

  it('has a visit with every field, one with a long note and two with gaps', () => {
    expect(
      readVisits({ limit: 4, skip: 0 }).data.map((visit) =>
        Object.values(visit),
      ),
    ).toStrictEqual([
      [
        'Robin de Vries',
        'Ring twice.',
        '555-0101',
        85,
        'Planned',
        'Tune a piano',
        '2027-01-01',
        '9:45',
        1,
        '9:00',
      ],
      [
        'Sam Okafor',
        'The organ is on the second floor. Ask for the key at the desk, and bring the long ladder.',
        '555-0102',
        240,
        'Confirmed',
        'Repair an organ',
        '2027-01-02',
        '10:45',
        2,
        '10:00',
      ],
      [
        'Alex Moreau',
        '',
        '',
        60,
        'Done',
        'Restring a harp',
        '2027-01-03',
        '11:45',
        3,
        '11:00',
      ],
      [
        'Robin de Vries',
        '',
        '555-0101',
        35,
        'Planned',
        'Look at a violin',
        '2027-01-04',
        '12:45',
        4,
        '12:00',
      ],
    ]);
  });

  it.each([
    { ids: [31, 32], skip: 30 },
    { ids: [], skip: 32 },
    { ids: [], skip: 40 },
  ])('stops at the last visit when $skip are skipped', ({ ids, skip }) => {
    expect(
      readVisits({ limit: 20, skip }).data.map(({ id }) => id),
    ).toStrictEqual(ids);
  });
});
