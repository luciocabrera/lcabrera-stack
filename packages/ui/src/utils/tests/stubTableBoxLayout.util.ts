/**
 * Gives a table's own scroll box a height and the clamping of a browser, since jsdom lays nothing out. `vi.restoreAllMocks()` takes it back.
 */

import { vi } from 'vite-plus/test';

const BOX_HEIGHT = 200;
const STATIC_ROW_HEIGHT = 32;

const isTableBox = (element: Element) =>
  element.matches('[data-testid="table-scroll-container"]');

const readContentHeight = (box: Element) => {
  const body = box.querySelector<HTMLElement>('[data-testid="table-body"]');
  const drawnHeight = body?.style.getPropertyValue('--x-height');

  return drawnHeight
    ? Number(drawnHeight.replace('px', ''))
    : (body?.querySelectorAll('tr').length ?? 0) * STATIC_ROW_HEIGHT;
};

export const stubTableBoxLayout = () => {
  const tops = new WeakMap<Element, number>();

  const clampTop = (box: Element) => {
    const max = Math.max(0, readContentHeight(box) - BOX_HEIGHT);
    const top = Math.min(tops.get(box) ?? 0, max);

    tops.set(box, top);

    return top;
  };

  vi.spyOn(Element.prototype, 'scrollTop', 'get').mockImplementation(
    function readTop(this: Element) {
      return isTableBox(this) ? clampTop(this) : 0;
    },
  );
  const writeTop = vi
    .spyOn(Element.prototype, 'scrollTop', 'set')
    .mockImplementation((top) => {
      const element = writeTop.mock.contexts.at(-1);

      if (!(element instanceof Element)) return;

      tops.set(element, top);

      if (isTableBox(element)) clampTop(element);
    });
  vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(
    function readHeight(this: Element) {
      return isTableBox(this) ? readContentHeight(this) : 0;
    },
  );
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(
    function readBoxHeight(this: Element) {
      return isTableBox(this) ? BOX_HEIGHT : 0;
    },
  );
  const scrollTo = vi.fn<(this: Element, options: ScrollToOptions) => void>(
    ({ top = 0 }) => {
      const element = scrollTo.mock.contexts.at(-1);

      if (element) element.scrollTop = top;
    },
  );

  Object.defineProperty(Element.prototype, 'scrollTo', {
    configurable: true,
    value: scrollTo,
  });
};
