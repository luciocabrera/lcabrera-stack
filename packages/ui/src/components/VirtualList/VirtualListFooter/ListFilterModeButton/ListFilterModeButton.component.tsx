import { Button } from '#ui/components/Button';

import type { ListFilterModeButtonProps } from './ListFilterModeButton.types';

import { useSetListFilterMode } from '../../contexts/list/actions';
import { useGetListFilterMode } from '../../contexts/list/selectors';

export const ListFilterModeButton = ({
  count,
  icon,
  mode,
  tooltip,
}: ListFilterModeButtonProps) => {
  const listFilterMode = useGetListFilterMode();
  const setListFilterMode = useSetListFilterMode();

  const isActive = listFilterMode === mode;

  const handleClick = () => {
    setListFilterMode(mode);
  };

  const label = `${tooltip} (${count})`;

  return (
    <Button
      aria-label={label}
      aria-pressed={isActive}
      icon={icon}
      onClick={handleClick}
      size='mini'
      tooltipContent={label}
      variant={isActive ? 'secondary' : 'ghost'}
    />
  );
};
