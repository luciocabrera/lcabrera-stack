import { useRef } from 'react';

import { useToggleOption } from '#ui/components/VirtualList/contexts/data/actions';
import { useGetSelectedValues } from '#ui/components/VirtualList/contexts/data/selectors';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { useToggleDropdown } from '../../contexts/meta/actions';
import {
  useGetIsAlwaysOpen,
  useGetIsInert,
  useGetIsOpen,
  useGetLabelId,
  useGetListboxId,
  useGetMode,
  useGetPlaceholder,
} from '../../contexts/meta/selectors';
import { useVirtualSelectTagOverflow } from '../../hooks';
import { resolveTagOverflow } from '../../utils';
import {
  getTriggerLabelProps,
  renderChevron,
  renderTriggerContent,
} from '../utils';

export const useVirtualSelectTrigger = () => {
  const translations = useTranslations();
  const triggerRef = useRef<HTMLButtonElement | HTMLDivElement | undefined>(
    undefined,
  );

  const isAlwaysOpen = useGetIsAlwaysOpen();
  const isInert = useGetIsInert();
  const isOpen = useGetIsOpen();
  const labelId = useGetLabelId();
  const listboxId = useGetListboxId();
  const mode = useGetMode();
  const placeholder = useGetPlaceholder();
  const selectedLabels = useGetSelectedValues();
  const toggleDropdown = useToggleDropdown();
  const toggleOption = useToggleOption();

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

  const content = renderTriggerContent({
    hasSelection,
    mode,
    onRemoveTag: toggleOption,
    overflowCount,
    placeholder,
    selected: selectedLabels,
    translations: translations.select,
    visibleTags,
  });

  const chevron = renderChevron({ isAlwaysOpen, isOpen });
  const labelProps = getTriggerLabelProps({ labelId });

  return {
    chevron,
    content,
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
