import type { FieldNode } from '@lcabrera/ui';

import type { SuggestSwatchValues } from './SuggestSwatch.types';

export const FIELDS: readonly FieldNode<SuggestSwatchValues>[] = [
  {
    accessor: 'swatch',
    clientValidation: { required: true },
    label: 'Name of the swatch',
    type: 'text',
  },
  {
    accessor: 'email',
    clientValidation: { required: true },
    label: 'Email',
    type: 'email',
  },
  {
    accessor: 'colours',
    description: 'Two colours are enough.',
    label: 'Colours',
    rows: 12,
    type: 'textarea',
  },
  {
    accessor: 'reason',
    label: 'Why it belongs in the list',
    rows: 20,
    type: 'textarea',
  },
  {
    accessor: 'isConsentGiven',
    label: 'I accept the privacy policy',
    type: 'boolean',
  },
];
