import * as stylex from '@stylexjs/stylex';

import { Button } from '#ui/components/Button';
import { EMPTY_OPERATORS } from '#ui/constants/filterOperators.constants';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { BooleanFilterInputProps } from './BooleanFilterInput.types';

import { styles } from './BooleanFilterInput.stylex';

export const BooleanFilterInput = ({
  filter,
  onChange,
}: BooleanFilterInputProps) => {
  const labels = useLabels();
  const getSelectedValue = () => {
    if (!filter) return 'all';
    if (filter.type === 'empty') return filter.operator;

    return filter.value ? 'true' : 'false';
  };
  const selectedValue = getSelectedValue();

  const handleSelectAll = () => onChange();
  const handleSelectFalse = () => onChange({ type: 'boolean', value: false });
  const handleSelectTrue = () => onChange({ type: 'boolean', value: true });

  return (
    <div {...stylex.props(styles.container)}>
      <Button
        onClick={handleSelectAll}
        size='sm'
        variant={selectedValue === 'all' ? 'primary' : 'outline'}
      >
        {labels.filters.all}
      </Button>
      <Button
        onClick={handleSelectTrue}
        size='sm'
        variant={selectedValue === 'true' ? 'primary' : 'outline'}
      >
        {labels.filters.true}
      </Button>
      <Button
        onClick={handleSelectFalse}
        size='sm'
        variant={selectedValue === 'false' ? 'primary' : 'outline'}
      >
        {labels.filters.false}
      </Button>
      {EMPTY_OPERATORS.map(({ value }) => (
        <Button
          key={value}
          onClick={() => {
            onChange({ operator: value, type: 'empty' });
          }}
          size='sm'
          variant={selectedValue === value ? 'primary' : 'outline'}
        >
          {labels.emptyOperators[value]}
        </Button>
      ))}
    </div>
  );
};
