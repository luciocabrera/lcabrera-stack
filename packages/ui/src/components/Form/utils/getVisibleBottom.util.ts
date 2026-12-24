type GetVisibleBottomArgs = {
  readonly boundary: Element;
  readonly element: Element;
};

const isClipping = (element: Element) =>
  getComputedStyle(element).overflowY !== 'visible';

export const getVisibleBottom = ({
  boundary,
  element,
}: GetVisibleBottomArgs) => {
  let bottom = element.getBoundingClientRect().bottom;
  let ancestor = element.parentElement ?? undefined;

  while (ancestor && ancestor !== boundary) {
    if (isClipping(ancestor)) {
      bottom = Math.min(bottom, ancestor.getBoundingClientRect().bottom);
    }

    ancestor = ancestor.parentElement ?? undefined;
  }

  return bottom;
};
