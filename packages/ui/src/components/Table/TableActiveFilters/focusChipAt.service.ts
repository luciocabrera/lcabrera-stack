type FocusChipAtArgs = {
  readonly line: HTMLElement | null;
  readonly place: number;
};

export const focusChipAt = ({ line, place }: FocusChipAtArgs) => {
  const chips = [
    ...(line?.querySelectorAll<HTMLElement>('button[data-chip]') ?? []),
  ].filter((button) => getComputedStyle(button).visibility !== 'hidden');
  const chip = chips[Math.min(place, chips.length - 1)];

  chip?.focus();

  return chip !== undefined && chip.ownerDocument.activeElement === chip;
};
