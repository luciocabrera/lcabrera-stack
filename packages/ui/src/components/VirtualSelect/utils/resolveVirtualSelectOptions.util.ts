import type { OptionAvatar } from '#ui/components/VirtualList';

import type { VirtualSelectOption } from '../VirtualSelect.types';

import { toOptionEntry } from './toOptionEntry.util';

type ResolveVirtualSelectOptionsArgs = {
  readonly options: readonly (string | VirtualSelectOption)[];
  readonly selected: readonly string[];
};

export const resolveVirtualSelectOptions = ({
  options,
  selected,
}: ResolveVirtualSelectOptionsArgs) => {
  const optionEntries: readonly VirtualSelectOption[] = options.map((option) =>
    toOptionEntry(option),
  );

  const hasAvatars = optionEntries.some((o) => o.avatar !== undefined);
  const avatars: ReadonlyMap<string, OptionAvatar | undefined> | undefined =
    hasAvatars
      ? new Map(optionEntries.map((o) => [o.label, o.avatar]))
      : undefined;
  const labelByValue = new Map(optionEntries.map((o) => [o.value, o.label]));
  const valueByLabel = new Map(optionEntries.map((o) => [o.label, o.value]));

  const getLabelFromValue = (value: string) => labelByValue.get(value) ?? value;
  const getValueFromLabel = (label: string) => valueByLabel.get(label) ?? label;

  const selectedLabels = selected.map((value) => getLabelFromValue(value));

  return {
    avatars,
    getLabelFromValue,
    getValueFromLabel,
    optionEntries,
    selectedLabels,
  };
};
