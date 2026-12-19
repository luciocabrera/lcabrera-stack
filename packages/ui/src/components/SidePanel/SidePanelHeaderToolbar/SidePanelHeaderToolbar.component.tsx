import { Button } from '#ui/components/Button';
import { MenuCloseIcon, PinIcon, PinOffIcon } from '#ui/components/Icons';
import { ICON_SIZE_MD } from '#ui/design-system/constants';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { SidePanelHeaderToolbarProps } from './SidePanelHeaderToolbar.types';

export const SidePanelHeaderToolbar = ({
  isBusy = false,
  isPinned,
  onClose,
  onTogglePin,
}: SidePanelHeaderToolbarProps) => {
  const labels = useLabels();
  const pinButtonTitle = isPinned
    ? labels.sidePanel.unpin
    : labels.sidePanel.pin;

  return (
    <>
      <Button
        aria-label={pinButtonTitle}
        icon={
          isPinned ? (
            <PinIcon size={ICON_SIZE_MD} />
          ) : (
            <PinOffIcon size={ICON_SIZE_MD} />
          )
        }
        isBusy={isBusy}
        onClick={onTogglePin}
        size='mini'
        title={pinButtonTitle}
        variant='ghost'
      />
      <Button
        aria-label={labels.sidePanel.close}
        icon={<MenuCloseIcon size={ICON_SIZE_MD} />}
        isBusy={isBusy}
        onClick={onClose}
        size='mini'
        title={labels.common.close}
        variant='ghost'
      />
    </>
  );
};
