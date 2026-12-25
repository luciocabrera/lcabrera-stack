const GROUP_SLOT = '\u{E000}';

export const splitGroupKeySubtotal = (subtotal: (group: string) => string) => {
  const worded = subtotal(GROUP_SLOT);
  const slot = worded.indexOf(GROUP_SLOT);

  if (slot === -1 || slot !== worded.lastIndexOf(GROUP_SLOT)) return;

  return {
    after: worded.slice(slot + GROUP_SLOT.length),
    before: worded.slice(0, slot),
  };
};
