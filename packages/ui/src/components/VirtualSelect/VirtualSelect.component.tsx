import * as stylex from '@stylexjs/stylex';

import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { VirtualSelectProps } from './VirtualSelect.types';

import { VirtualSelectProvider } from './contexts';
import { useVirtualSelect } from './hooks';
import { styles } from './VirtualSelect.stylex';
import { VirtualSelectDropdown } from './VirtualSelectDropdown/VirtualSelectDropdown.component';
import { VirtualSelectHeader } from './VirtualSelectHeader/VirtualSelectHeader.component';
import { VirtualSelectHiddenInputs } from './VirtualSelectHiddenInputs/VirtualSelectHiddenInputs.component';
import { VirtualSelectLabel } from './VirtualSelectLabel/VirtualSelectLabel.component';

// fallow-ignore-next-line complexity -- false positive, case FP-0002: prop count of a required public API; no branching to remove
export const VirtualSelect = ({
  'aria-describedby': describedBy,
  'aria-invalid': isInvalid,
  'aria-labelledby': labelledBy,
  attachedEdge,
  customStylex,
  dataState,
  id,
  isAlwaysOpen = false,
  isBusy = false,
  isDisabled = false,
  label,
  listboxId,
  listMaxHeight,
  mode,
  name,
  onChange,
  onFetchInitial,
  onFetchMore,
  onOpenChange,
  options = [],
  placeholder,
  placement,
  selected,
  shouldFillHeight = false,
  shouldShowLoadedCount,
}: VirtualSelectProps) => {
  const translations = useTranslations();
  const { containerRef, selectedLabels, triggerRef, ...shell } =
    useVirtualSelect({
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
    });

  return (
    <VirtualSelectProvider
      anchorRef={containerRef}
      dataState={shell.effectiveDataState}
      filter={{ type: 'select', values: selectedLabels }}
      listState={{
        avatars: shell.avatars,
        hasCheckboxes: shell.isMulti,
        hasSelectAll: shell.isMulti,
        labelId: shell.labelId ?? labelledBy,
        listboxId: shell.resolvedListboxId,
        listMaxHeight,
        onChange: shell.handleListChange,
        onFetchInitial,
        onFetchMore,
        shouldFillHeight,
        shouldShowLoadedCount,
      }}
      metaState={{
        attachedEdge,
        customStylex,
        describedBy,
        hasOwnLabel: shell.labelId !== undefined,
        isAlwaysOpen,
        isBusy,
        isDisabled,
        isInvalid,
        isOpen: shell.isOpen,
        isOpenedByTouch: shell.isOpenedByTouch,
        mode,
        onCloseDropdown: shell.dismissDropdown,
        onToggleDropdown: shell.toggleDropdown,
        placeholder: placeholder ?? translations.select.placeholder,
        placement,
        triggerId: shell.triggerId,
      }}
      triggerRef={triggerRef}
    >
      <div
        ref={containerRef}
        {...stylex.props(
          styles.container,
          shouldFillHeight ? styles.containerFill : undefined,
        )}
      >
        <VirtualSelectLabel label={label} />
        <VirtualSelectHeader />
        <VirtualSelectDropdown />
        <VirtualSelectHiddenInputs name={name} selected={selected} />
      </div>
    </VirtualSelectProvider>
  );
};
