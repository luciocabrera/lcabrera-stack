import type { Visit, VisitPage } from './CardFieldsTables.types';

type ReadVisitsArgs = { readonly limit: number; readonly skip: number };

const TOTAL = 30;

const PEOPLE = [
  { customer: 'Robin de Vries', phone: '555-0101' },
  { customer: 'Sam Okafor', phone: '555-0102' },
  { customer: 'Alex Moreau', phone: '' },
];

const JOBS = [
  { notes: 'Ring twice.', price: 85, status: 'Planned', work: 'Tune a piano' },
  {
    notes:
      'The organ is on the second floor. Ask for the key at the desk, and bring the long ladder.',
    price: 240,
    status: 'Confirmed',
    work: 'Repair an organ',
  },
  { notes: '', price: 60, status: 'Done', work: 'Restring a harp' },
  { notes: '', price: 35, status: 'Planned', work: 'Look at a violin' },
];

const toVisit = (index: number): readonly Visit[] => {
  const person = PEOPLE[index % PEOPLE.length];
  const job = JOBS[index % JOBS.length];

  if (person === undefined || job === undefined) return [];

  const hour = 9 + (index % 7);

  return [
    {
      ...job,
      ...person,
      day: `2027-01-${String((index % 28) + 1).padStart(2, '0')}`,
      end: `${String(hour)}:45`,
      id: index + 1,
      start: `${String(hour)}:00`,
    },
  ];
};

export const readVisits = ({ limit, skip }: ReadVisitsArgs): VisitPage => ({
  data: Array.from(
    { length: Math.max(0, Math.min(limit, TOTAL - skip)) },
    (_, offset) => skip + offset,
  ).flatMap((index) => toVisit(index)),
  total: TOTAL,
});
