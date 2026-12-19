import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';

import { Button } from '#ui/components/Button';
import { InfoBox } from '#ui/components/InfoBox';
import { SidePanelSectionHeader } from '#ui/components/SidePanel';
import { useGetColumns } from '#ui/components/Table/contexts/TableConfig/columns/selectors/useGetColumns.hook';
import { useGetTableGroupingCapabilities } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { resolveGroupingRefusalMessage } from '#ui/components/Table/utils/resolveGroupingRefusalMessage.util';
import { VirtualSelect } from '#ui/components/VirtualSelect';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { AddAggregateSectionProps } from './AddAggregateSection.types';

import { useAddColumnAggregate } from '../../TableDrawerContext/actions';
import {
  useGetGroupingAggregates,
  useGetGroupingKeys,
} from '../../TableDrawerContext/selectors';
import {
  resolveAddableAggregates,
  toAggregatableColumnOptions,
} from '../utils';
import { styles } from './AddAggregateSection.stylex';

export const AddAggregateSection = ({
  isBusy = false,
}: AddAggregateSectionProps) => {
  const translations = useTranslations();
  const columns = useGetColumns();
  const capabilities = useGetTableGroupingCapabilities();
  const groupingKeys = useGetGroupingKeys();
  const aggregates = useGetGroupingAggregates();
  const addColumnAggregate = useAddColumnAggregate();

  const [selectedColumn, setSelectedColumn] = useState('');
  const [selectedFn, setSelectedFn] = useState('');

  const columnOptions = toAggregatableColumnOptions({
    capabilities,
    columns,
    groupingKeys,
  });
  const stagedGroupKeys = new Set(groupingKeys);
  const { gap, options: fnOptions } = resolveAddableAggregates({
    applied: aggregates,
    capability: capabilities[selectedColumn],
    columnKey: selectedColumn,
    isGroupKey: stagedGroupKeys.has(selectedColumn),
    translations: translations.aggregates,
  });
  const gapMessage =
    gap === undefined
      ? undefined
      : resolveGroupingRefusalMessage({
          refusal: gap,
          translations: translations.columnGroupingRefusals,
        });
  const selectedOption = fnOptions.find(
    (option) => option.value === selectedFn,
  );

  const handleColumnChange = (values: readonly string[]) => {
    setSelectedColumn(values[0] ?? '');
    setSelectedFn('');
  };

  const handleAddAggregate = () => {
    if (!selectedColumn || selectedOption === undefined) return;

    addColumnAggregate({ columnKey: selectedColumn, fn: selectedOption.value });
    setSelectedColumn('');
    setSelectedFn('');
  };

  return (
    <div {...stylex.props(styles.container)}>
      <SidePanelSectionHeader title={translations.grouping.add} />
      <VirtualSelect
        isBusy={isBusy}
        mode='single'
        onChange={handleColumnChange}
        options={columnOptions}
        placeholder={translations.tableSettings.columnPlaceholder}
        selected={selectedColumn ? [selectedColumn] : []}
      />
      {gapMessage === undefined ? (
        <VirtualSelect
          isBusy={isBusy}
          isDisabled={!selectedColumn}
          mode='single'
          onChange={(values) => {
            setSelectedFn(values[0] ?? '');
          }}
          options={fnOptions}
          placeholder={translations.grouping.functionPlaceholder}
          selected={selectedOption ? [selectedOption.value] : []}
        />
      ) : (
        <InfoBox>{gapMessage}</InfoBox>
      )}
      <Button
        isBusy={isBusy}
        isDisabled={!selectedColumn || selectedOption === undefined}
        onClick={handleAddAggregate}
        variant='primary'
      >
        {translations.common.add}
      </Button>
    </div>
  );
};
