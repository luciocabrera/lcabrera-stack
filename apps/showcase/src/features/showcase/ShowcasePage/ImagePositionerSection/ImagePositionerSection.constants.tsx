import type { FieldNode } from '@lcabrera/ui/components/Form';
import type { ImagePosition } from '@lcabrera/ui/components/ImagePositioner';

import { ImagePositioner } from '@lcabrera/ui/components/ImagePositioner';

export const PORTRAIT_SRC = '/portrait-example.svg';

export const FACE: ImagePosition = { size: 0.6, x: 0.55, y: 0.42 };

export type PortraitValues = {
  readonly portrait: ImagePosition;
};

export const PORTRAIT_FIELDS: readonly FieldNode<PortraitValues>[] = [
  {
    accessor: 'portrait',
    description: 'The circle is what a visitor sees.',
    label: 'Portrait',
    renderField: ({ describedBy, fieldId, isDisabled, onChange, value }) => (
      <ImagePositioner
        aria-describedby={describedBy}
        id={fieldId}
        initialValue={FACE}
        isDisabled={isDisabled}
        isRound
        label='Portrait'
        name='portrait'
        onChange={onChange}
        previewWidths={[120, 64, 36]}
        src={PORTRAIT_SRC}
        value={value as ImagePosition}
      />
    ),
    type: 'custom',
  },
];
