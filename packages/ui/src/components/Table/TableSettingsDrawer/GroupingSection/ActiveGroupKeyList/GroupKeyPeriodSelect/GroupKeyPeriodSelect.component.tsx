import { Select } from '#ui/components/Select';
import { useGetTableColumnGroupingCapability } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { isTableGroupPeriod } from '#ui/components/Table/utils/isTableGroupPeriod.util';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { GroupKeyPeriodSelectProps } from './GroupKeyPeriodSelect.types';

import { useSetGroupKeyPeriod } from '../../../TableDrawerContext/actions';
import { useGetGroupingPeriods } from '../../../TableDrawerContext/selectors';
import { styles } from './GroupKeyPeriodSelect.stylex';

const RAW_VALUE = '';

export const GroupKeyPeriodSelect = ({
  columnKey,
  isBusy,
  label,
}: GroupKeyPeriodSelectProps) => {
  const labels = useLabels();
  const capability = useGetTableColumnGroupingCapability(columnKey);
  const periods = useGetGroupingPeriods();
  const setGroupKeyPeriod = useSetGroupKeyPeriod();

  const available = capability?.periods ?? [];

  if (available.length === 0) return;

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const { value } = event.target;

    setGroupKeyPeriod({
      columnKey,
      period: isTableGroupPeriod(value) ? value : undefined,
    });
  };

  return (
    <Select
      aria-label={labels.grouping.period(label)}
      customStylex={styles.periodSelect}
      disabled={isBusy}
      onChange={handleChange}
      options={[
        { label: labels.grouping.periodRaw, value: RAW_VALUE },
        ...available.map((period) => ({
          label: labels.groupPeriods[period],
          value: period,
        })),
      ]}
      value={periods[columnKey] ?? RAW_VALUE}
    />
  );
};
