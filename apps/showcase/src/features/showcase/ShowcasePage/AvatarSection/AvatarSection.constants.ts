import type { FieldNode } from '@lcabrera/ui/components/Form';

export type PersonValues = {
  readonly person: string;
};

export const PERSON_FIELDS: readonly FieldNode<PersonValues>[] = [
  {
    accessor: 'person',
    label: 'Person',
    options: [
      {
        avatar: { color: '#1a1a1a', src: '/avatar-example.svg' },
        label: 'Alex Stone',
        value: 'alex',
      },
      { avatar: { color: '#2f855a' }, label: 'Sam de Wit', value: 'sam' },
      { avatar: {}, label: 'Kim', value: 'kim' },
      { label: 'Anyone', value: 'any' },
    ],
    type: 'select',
  },
];
