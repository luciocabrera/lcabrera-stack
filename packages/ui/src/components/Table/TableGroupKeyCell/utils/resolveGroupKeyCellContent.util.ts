import type { TableGroupKeyDrawing } from '#ui/components/Table/TableGroupKeyCell/TableGroupKeyCell.types';

import { readNodeText } from '#ui/components/Table/cellRenderers/readNodeText.util';

import { splitGroupKeySubtotal } from './splitGroupKeySubtotal.util';

type ResolveGroupKeyCellContentArgs = {
  readonly drawing: TableGroupKeyDrawing;
  readonly isBucketed: boolean;
  readonly isSubtotalLevel: boolean;
  readonly subtotal: (group: string) => string;
  readonly text: string;
};

const UNWORDED = { after: '', before: '' };

export const resolveGroupKeyCellContent = ({
  drawing,
  isBucketed,
  isSubtotalLevel,
  subtotal,
  text,
}: ResolveGroupKeyCellContentArgs) => {
  if (isBucketed) return { text, wording: undefined };

  const keyText =
    [
      drawing.text ?? '',
      readNodeText(drawing.content),
      drawing.optionLabel ?? '',
    ]
      .map((candidate) => candidate.trim())
      .find((candidate) => candidate !== '') ?? '';

  if (!isSubtotalLevel)
    return { text: keyText === '' ? text : keyText, wording: UNWORDED };

  return {
    text: keyText === '' ? text : subtotal(keyText),
    wording: splitGroupKeySubtotal(subtotal),
  };
};
