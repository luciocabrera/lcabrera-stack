import type { ReactNode } from 'react';

import { isValidElement } from 'react';

export const readNodeText = (node: ReactNode): string => {
  if (typeof node === 'string') return node;
  if (typeof node === 'number' || typeof node === 'bigint') return String(node);
  if (Array.isArray(node))
    return node.map((child) => readNodeText(child)).join('');
  if (isValidElement<{ readonly children?: ReactNode }>(node))
    return readNodeText(node.props.children);

  return '';
};
