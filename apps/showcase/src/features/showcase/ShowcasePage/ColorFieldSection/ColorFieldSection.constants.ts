import type { FieldNode } from '@lcabrera/ui/components/Form';

export type ColorFieldValues = {
  readonly color: string;
};

export const COLOR_FIELDS: readonly FieldNode<ColorFieldValues>[] = [
  {
    accessor: 'color',
    description: 'Pick the color people see beside the name.',
    hasCustomColor: true,
    label: 'Color',
    options: [
      { label: 'Green', value: '#2f855a' },
      { label: 'Blue', value: '#2b6cb0' },
      { description: 'Used by Sam', label: 'Pale yellow', value: '#fffde7' },
      { label: 'Red', value: '#c53030' },
      { label: 'Almost black', value: '#1a1a1a' },
    ],
    previewText: 'Robin Vos',
    type: 'color',
  },
];
