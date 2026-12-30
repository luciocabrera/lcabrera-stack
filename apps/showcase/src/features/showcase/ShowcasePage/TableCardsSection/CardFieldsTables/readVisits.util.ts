import type { Visit, VisitPage } from './CardFieldsTables.types';

type ReadVisitsArgs = { readonly limit: number; readonly skip: number };

const ROUNDS = 8;

const KINDS = [
  {
    customer: 'Robin de Vries',
    notes: 'Ring twice.',
    phone: '555-0101',
    price: 85,
    status: 'Planned',
    work: 'Tune a piano',
  },
  {
    customer: 'Sam Okafor',
    notes:
      'The organ is on the second floor. Ask for the key at the desk, and bring the long ladder.',
    phone: '555-0102',
    price: 240,
    status: 'Confirmed',
    work: 'Repair an organ',
  },
  {
    customer: 'Alex Moreau',
    notes: '',
    phone: '',
    price: 60,
    status: 'Done',
    work: 'Restring a harp',
  },
  {
    customer: 'Robin de Vries',
    notes: '',
    phone: '555-0101',
    price: 35,
    status: 'Planned',
    work: 'Look at a violin',
  },
];

const VISITS: readonly Visit[] = Array.from({ length: ROUNDS }, () => KINDS)
  .flat()
  .map((kind, index) => {
    const hour = String(9 + (index % 7));

    return {
      ...kind,
      day: `2027-01-${String((index % 28) + 1).padStart(2, '0')}`,
      end: `${hour}:45`,
      id: index + 1,
      start: `${hour}:00`,
    };
  });

export const readVisits = ({ limit, skip }: ReadVisitsArgs): VisitPage => ({
  data: VISITS.slice(skip, skip + limit),
  total: VISITS.length,
});
