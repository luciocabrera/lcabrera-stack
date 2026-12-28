import type { MouseEvent } from 'react';

import { useGetSelectedValues } from '#ui/components/VirtualList/contexts/data/selectors';
import {
  useGetLabelId,
  useGetListboxId,
  useGetOptionAvatar,
} from '#ui/components/VirtualList/contexts/list/selectors';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { useToggleDropdown } from '../../contexts/meta/actions';
import {
  useGetDescribedBy,
  useGetHasOwnLabel,
  useGetIsAlwaysOpen,
  useGetIsDisabled,
  useGetIsInert,
  useGetIsInvalid,
  useGetIsOpen,
  useGetMode,
  useGetPlaceholder,
  useGetTriggerId,
} from '../../contexts/meta/selectors';
import { useVirtualSelectTriggerRef } from '../../contexts/useVirtualSelectTriggerRef.hook';
import { useVirtualSelectTagOverflow } from '../../hooks';
import { resolveTagOverflow } from '../../utils';
import {
  getTriggerLabelProps,
  getTriggerValueIds,
  isTouchClick,
  renderChevron,
  renderTriggerContent,
} from '../utils';
import { useRemoveTag } from './useRemoveTag.hook';
import { useTriggerKeyDown } from './useTriggerKeyDown.hook';

export const useVirtualSelectTrigger = () => {
  const translations = useTranslations();

  const describedBy = useGetDescribedBy();
  const hasOwnLabel = useGetHasOwnLabel();
  const isAlwaysOpen = useGetIsAlwaysOpen();
  const isDisabled = useGetIsDisabled();
  const isInert = useGetIsInert();
  const isInvalid = useGetIsInvalid();
  const isOpen = useGetIsOpen();
  const labelId = useGetLabelId();
  const listboxId = useGetListboxId();
  const mode = useGetMode();
  const placeholder = useGetPlaceholder();
  const selectedLabels = useGetSelectedValues();
  const avatar = useGetOptionAvatar(selectedLabels[0]);
  const toggleDropdown = useToggleDropdown();
  const triggerId = useGetTriggerId();
  const triggerRef = useVirtualSelectTriggerRef();
  const handleKeyDown = useTriggerKeyDown();
  const removeTag = useRemoveTag();

  const visibleTagCount = useVirtualSelectTagOverflow({
    mode,
    selected: selectedLabels,
    triggerRef,
  });

  const { overflowCount, visibleTags } = resolveTagOverflow({
    mode,
    selectedLabels,
    visibleTagCount,
  });

  const hasSelection = selectedLabels.length > 0;
  const shouldUseTagButtons = mode === 'multi' && hasSelection;
  const shouldUseDivTrigger = isAlwaysOpen || shouldUseTagButtons;

  const valueCount = Math.max(
    1,
    visibleTags.length + Math.min(overflowCount, 1),
  );

  const content = renderTriggerContent({
    avatar,
    hasSelection,
    isDisabled,
    mode,
    onRemoveTag: removeTag,
    overflowCount,
    placeholder,
    selected: selectedLabels,
    translations: translations.select,
    valueIds:
      triggerId === undefined
        ? undefined
        : getTriggerValueIds({ triggerId, valueCount }),
    visibleTags,
  });

  const chevron = renderChevron({ isAlwaysOpen, isOpen });
  const labelProps = getTriggerLabelProps({
    describedBy,
    hasOwnLabel,
    isInvalid,
    labelId,
    triggerId,
    valueCount,
  });

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    toggleDropdown({ isTouch: isTouchClick(event.nativeEvent) });
  };

  const controlProps = {
    ...labelProps,
    'aria-controls': listboxId,
    'aria-disabled': isInert,
    'aria-expanded': isOpen,
    'aria-haspopup': 'listbox',
    onClick: isInert ? undefined : handleClick,
    onKeyDown: isInert ? undefined : handleKeyDown,
  } as const;

  return {
    chevron,
    content,
    controlProps,
    isInert,
    isOpen,
    labelProps,
    listboxId,
    mode,
    shouldUseDivTrigger,
    shouldUseTagButtons,
    toggleDropdown,
    triggerRef,
  };
};
