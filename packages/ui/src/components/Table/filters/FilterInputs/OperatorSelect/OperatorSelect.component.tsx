import { VirtualSelect } from '#ui/components/VirtualSelect';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { OperatorSelectProps } from './OperatorSelect.types';

import {
  getOperatorFromFilter,
  getOperatorOptions,
  getSelectedOperatorLabel,
  resolveOperatorChange,
} from '../utils';

export const OperatorSelect = ({
  attachedEdge,
  dataType,
  filter,
  onChange,
  onOpenChange,
}: OperatorSelectProps) => {
  const translations = useTranslations();
  const operator = getOperatorFromFilter({ dataType, filter });
  const operatorOptions = getOperatorOptions({ dataType, translations });
  const operatorLabels = operatorOptions.map((op) => op.label);

  const selectedOperatorLabel = getSelectedOperatorLabel({
    filter,
    operator,
    operatorOptions,
  });

  const handleOperatorChange = (selectedLabels: string[]) => {
    const selectedLabel = selectedLabels[0];
    if (!selectedLabel) return;

    const matchingOp = operatorOptions.find((op) => op.label === selectedLabel);
    if (!matchingOp || filter?.type === 'boolean') return;

    onChange(
      resolveOperatorChange({ dataType, filter, operator: matchingOp.value }),
    );
  };

  return (
    <VirtualSelect
      attachedEdge={attachedEdge}
      mode='single'
      onChange={handleOperatorChange}
      onOpenChange={onOpenChange}
      options={operatorLabels}
      placeholder={translations.filters.operatorPlaceholder}
      selected={selectedOperatorLabel}
    />
  );
};
