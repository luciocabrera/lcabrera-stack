export const focusGridSettings = (wrapper: HTMLElement | null) => {
  const grid = wrapper?.querySelector(
    ':scope table:is([role=grid], [role=treegrid])',
  );
  const searchBox = wrapper?.querySelector(':scope search :is(input, select)');
  const settings = wrapper?.querySelector<HTMLElement>(
    ':scope button[data-table-settings]',
  );

  if (!grid || searchBox || !settings) return false;

  settings.focus();

  return settings.ownerDocument.activeElement === settings;
};
