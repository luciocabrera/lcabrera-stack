type GetSelectedIndexArgs = {
  readonly filteredOptions: readonly string[];
  readonly selectedValues: readonly string[];
  readonly shouldShowSelectAll: boolean;
};

export const getSelectedIndex = ({
  filteredOptions,
  selectedValues,
  shouldShowSelectAll,
}: GetSelectedIndexArgs) => {
  const selected = new Set(selectedValues);
  const optionIndex = filteredOptions.findIndex((option) =>
    selected.has(option),
  );

  return shouldShowSelectAll && optionIndex !== -1
    ? optionIndex + 1
    : optionIndex;
};
