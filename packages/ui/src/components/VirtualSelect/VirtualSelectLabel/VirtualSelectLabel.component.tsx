import { Text } from '#ui/components/Text';
import { useGetLabelId } from '#ui/components/VirtualList/contexts/list/selectors';

import type { VirtualSelectLabelProps } from './VirtualSelectLabel.types';

import { styles } from '../VirtualSelect.stylex';

export const VirtualSelectLabel = ({ label }: VirtualSelectLabelProps) => {
  const labelId = useGetLabelId();

  if (label === undefined) return;

  return (
    <Text
      as='span'
      customStylex={styles.label}
      id={labelId}
      size='sm'
      weight='medium'
    >
      {label}
    </Text>
  );
};
