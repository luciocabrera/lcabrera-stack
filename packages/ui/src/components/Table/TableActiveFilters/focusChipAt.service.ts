type FocusChipAtArgs = {
  readonly line: HTMLElement | null;
  readonly place: number;
};

export const focusChipAt = ({ line, place }: FocusChipAtArgs) => {
  const chips = [
    ...(line?.querySelectorAll<HTMLElement>('button[data-chip]:not([inert])') ??
      []),
  ];
  const chip = chips[place] ?? chips.at(-1);

  if (chip === undefined) return false;

  chip.focus();

  return chip.ownerDocument.activeElement === chip;
};
