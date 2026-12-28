import type { FieldChange } from './TableLinesSection.types';

type SavedChanges = {
  readonly changes: readonly FieldChange[];
  readonly id: string;
  readonly person: string;
  readonly savedAt: string;
};

export const SHORT_LINE_COUNT = 2;

export const SAVES: readonly SavedChanges[] = [
  {
    changes: [
      { after: 'Delivered', before: 'On its way', field: 'Status' },
      {
        after: 'Left with the neighbours at number 12, who signed for it',
        before: '',
        field: 'Notes',
      },
      { after: '2027-01-05', before: '2027-01-04', field: 'Delivery date' },
    ],
    id: 'S-3',
    person: 'Robin de Vries',
    savedAt: '2027-01-05',
  },
  {
    changes: [{ after: 'North', before: 'South', field: 'Route' }],
    id: 'S-2',
    person: 'Sam Okafor',
    savedAt: '2027-01-03',
  },
  {
    changes: [
      { after: '48.50', before: '42.00', field: 'Total' },
      { after: '', before: 'Gift wrap', field: 'Notes' },
    ],
    id: 'S-1',
    person: 'Alex Moreau',
    savedAt: '2027-01-02',
  },
];
