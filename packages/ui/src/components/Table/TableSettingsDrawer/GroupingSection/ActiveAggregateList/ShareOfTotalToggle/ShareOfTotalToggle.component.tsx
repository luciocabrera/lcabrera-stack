import { Button } from '#ui/components/Button';
import { BarChartIcon } from '#ui/components/Icons';
import { isShareableAggregate } from '#ui/components/Table/contexts/TableConfig/grouping/utils';
import { ICON_SIZE_MD } from '#ui/design-system/constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ShareOfTotalToggleProps } from './ShareOfTotalToggle.types';

import { useToggleGroupShare } from '../../../TableDrawerContext/actions';
import { useGetGroupingShares } from '../../../TableDrawerContext/selectors';

export const ShareOfTotalToggle = ({
  columnKey,
  fn,
  isBusy = false,
  label,
}: ShareOfTotalToggleProps) => {
  const translations = useTranslations();
  const shares = useGetGroupingShares();
  const toggleGroupShare = useToggleGroupShare();

  if (!isShareableAggregate(fn)) return;

  const isShared = shares.some(
    (share) => share.columnKey === columnKey && share.fn === fn,
  );
  const description = translations.grouping.shareOfTotalToggle(label);

  return (
    <Button
      aria-label={description}
      aria-pressed={isShared}
      icon={<BarChartIcon size={ICON_SIZE_MD} />}
      isBusy={isBusy}
      onClick={() => {
        toggleGroupShare({ columnKey, fn });
      }}
      size='mini'
      tooltipContent={description}
      variant={isShared ? 'primary' : 'ghost'}
    />
  );
};
