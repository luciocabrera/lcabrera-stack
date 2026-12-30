export const readContentWidth = (element: HTMLElement) => {
  const { paddingLeft, paddingRight } = getComputedStyle(element);
  const padding = [paddingLeft, paddingRight].map((side) =>
    Number(side.replace('px', '')),
  );

  return padding.reduce((width, side) => width - side, element.clientWidth);
};
