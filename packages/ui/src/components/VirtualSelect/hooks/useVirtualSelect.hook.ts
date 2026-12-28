import { useId, useRef } from 'react';

import type { SelectFilter } from '#ui/types/filterOperators.types';

import { useClickOutside } from '#ui/hooks';

import type { VirtualSelectProps } from '../VirtualSelect.types';

import {
  buildFallbackDataState,
  resolveVirtualSelectChange,
  resolveVirtualSelectOptions,
} from '../utils';
import { useFocusOnLabelClick } from './useFocusOnLabelClick.hook';
import { useLeaveDropdown } from './useLeaveDropdown.hook';
import { useVirtualSelectDropdown } from './useVirtualSelectDropdown.hook';

type UseVirtualSelectArgs = {
  readonly dataState: VirtualSelectProps['dataState'];
  readonly id?: VirtualSelectProps['id'];
  readonly isAlwaysOpen: boolean;
  readonly isBusy: boolean;
  readonly isDisabled: boolean;
  readonly label?: VirtualSelectProps['label'];
  readonly labelledBy?: VirtualSelectProps['aria-labelledby'];
  readonly listboxId: VirtualSelectProps['listboxId'];
  readonly mode: VirtualSelectProps['mode'];
  readonly onChange: VirtualSelectProps['onChange'];
  readonly onOpenChange: VirtualSelectProps['onOpenChange'];
  readonly options: readonly (
    | NonNullable<VirtualSelectProps['options']>[number]
    | string
  )[];
  readonly selected: VirtualSelectProps['selected'];
};

export const useVirtualSelect = ({
  dataState,
  id,
  isAlwaysOpen,
  isBusy,
  isDisabled,
  label,
  labelledBy,
  listboxId,
  mode,
  onChange,
  onOpenChange,
  options,
  selected,
}: UseVirtualSelectArgs) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement | HTMLDivElement | undefined>(
    undefined,
  );

  const generatedListboxId = useId();
  const resolvedListboxId =
    listboxId ?? `virtual-select-listbox-${generatedListboxId}`;
  const labelId =
    label === undefined
      ? undefined
      : `virtual-select-label-${generatedListboxId}`;
  const generatedTriggerId =
    labelledBy === undefined
      ? undefined
      : `virtual-select-trigger-${generatedListboxId}`;
  const labelledTriggerId =
    labelId === undefined ? generatedTriggerId : `${labelId}-trigger`;

  const { avatars, getValueFromLabel, optionEntries, selectedLabels } =
    resolveVirtualSelectOptions({ options, selected });

  const { closeDropdown, isOpen, isOpenedByTouch, toggleDropdown } =
    useVirtualSelectDropdown({
      isAlwaysOpen,
      isInert: isBusy || isDisabled,
      onOpenChange,
    });

  const dismissDropdown = () => {
    closeDropdown();
    triggerRef.current?.focus({ preventScroll: true });
  };

  useLeaveDropdown({
    containerRef,
    isOpen,
    onEscape: dismissDropdown,
    onFocusOutside: closeDropdown,
  });

  useClickOutside({
    onClickOutside: closeDropdown,
    ref: containerRef,
  });

  useFocusOnLabelClick({ labelId: labelId ?? labelledBy, triggerRef });

  const isMulti = mode === 'multi';
  const effectiveDataState = dataState ?? buildFallbackDataState(optionEntries);

  const handleListChange = (filter?: SelectFilter) => {
    const { nextSelected, shouldCloseDropdown } = resolveVirtualSelectChange({
      filter,
      getValueFromLabel,
      mode,
      selected,
    });

    onChange([...nextSelected]);

    if (shouldCloseDropdown) {
      dismissDropdown();
    }
  };

  return {
    avatars,
    closeDropdown,
    containerRef,
    dismissDropdown,
    effectiveDataState,
    handleListChange,
    isMulti,
    isOpen,
    isOpenedByTouch,
    labelId,
    resolvedListboxId,
    selectedLabels,
    toggleDropdown,
    triggerId: id ?? labelledTriggerId,
    triggerRef,
  };
};
