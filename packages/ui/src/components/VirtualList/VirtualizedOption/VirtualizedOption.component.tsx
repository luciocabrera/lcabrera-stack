import type { VirtualizedOptionProps } from './VirtualizedOption.types';

import { usePickOption, useToggleSelectAll } from '../contexts/data/actions';
import {
  useGetFilteredOptions,
  useGetHasMore,
  useGetIsAllSelected,
  useGetIsLoadingOptions,
  useGetSelectedValues,
  useGetShouldShowSelectAll,
  useGetTotalItems,
} from '../contexts/data/selectors';
import { useSetActiveIndex } from '../contexts/list/actions';
import {
  useGetHasCheckboxes,
  useGetIsActiveOption,
  useGetListboxId,
  useGetOptionAvatar,
} from '../contexts/list/selectors';
import { SelectAllOption } from '../SelectAllOption';
import { SelectOption } from '../SelectOption';
import { getOptionId } from '../utils/getOptionId.util';

export const VirtualizedOption = ({ index }: VirtualizedOptionProps) => {
  const filteredOptions = useGetFilteredOptions();
  const hasCheckboxes = useGetHasCheckboxes();
  const hasMore = useGetHasMore();
  const isActive = useGetIsActiveOption(index);
  const isAllSelected = useGetIsAllSelected();
  const isLoadingOptions = useGetIsLoadingOptions();
  const listboxId = useGetListboxId();
  const selectedValues = useGetSelectedValues();
  const shouldShowSelectAll = useGetShouldShowSelectAll();
  const totalItems = useGetTotalItems();
  const setActiveIndex = useSetActiveIndex();
  const pickOption = usePickOption();
  const toggleSelectAll = useToggleSelectAll();

  const optionIndex = shouldShowSelectAll ? index - 1 : index;
  const option = filteredOptions[optionIndex];
  const avatar = useGetOptionAvatar(option);

  const rowProps = {
    id: getOptionId({ index, listboxId }),
    index,
    isActive,
    isLoading: isLoadingOptions,
    setSize: hasMore ? -1 : totalItems,
  };

  const handleSelectAll = () => {
    setActiveIndex(index);
    toggleSelectAll();
  };

  if (index === 0 && shouldShowSelectAll) {
    return (
      <SelectAllOption
        {...rowProps}
        isAllSelected={isAllSelected}
        onSelectAll={handleSelectAll}
      />
    );
  }

  if (option === undefined) {
    return;
  }

  const handleToggle = () => {
    setActiveIndex(index);
    pickOption(option);
  };

  return (
    <SelectOption
      {...rowProps}
      avatar={avatar}
      hasCheckbox={hasCheckboxes}
      isSelected={selectedValues.includes(option)}
      onToggle={handleToggle}
      option={option}
    />
  );
};
