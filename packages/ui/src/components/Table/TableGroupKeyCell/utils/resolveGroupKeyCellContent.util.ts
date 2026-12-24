import type { ReactNode } from 'react';

import { readNodeText } from './readNodeText.util';
import { splitGroupKeySubtotal } from './splitGroupKeySubtotal.util';

type ResolveGroupKeyCellContentArgs = {
  readonly isBucketed: boolean;
  readonly isSubtotalLevel: boolean;
  readonly renderedKey: ReactNode;
  readonly subtotal: (group: string) => string;
  readonly text: string;
};

const UNWORDED = { after: '', before: '' };

export const resolveGroupKeyCellContent = ({
  isBucketed,
  isSubtotalLevel,
  renderedKey,
  subtotal,
  text,
}: ResolveGroupKeyCellContentArgs) => {
  if (isBucketed) return { text, wording: undefined };

  const keyText = readNodeText(renderedKey).trim();

  if (!isSubtotalLevel)
    return { text: keyText === '' ? text : keyText, wording: UNWORDED };

  return {
    text: keyText === '' ? text : subtotal(keyText),
    wording: splitGroupKeySubtotal(subtotal),
  };
};
