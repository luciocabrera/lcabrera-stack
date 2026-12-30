export const readChipWidth = (chip: HTMLElement) => {
  const { clientWidth = 0, scrollWidth = 0 } = chip.firstElementChild ?? {};

  return chip.offsetWidth + scrollWidth - clientWidth;
};
