/**
 * Gives jsdom's elements the one box a shown element has, or none where the test hides them.
 */

import { vi } from 'vite-plus/test';

export const stubElementBoxes = (isHidden?: (element: Element) => boolean) => {
  vi.spyOn(Element.prototype, 'getClientRects').mockImplementation(function (
    this: Element,
  ) {
    return (isHidden?.(this) ? [] : [{}]) as unknown as DOMRectList;
  });
};
