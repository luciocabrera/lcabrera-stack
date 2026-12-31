import { Button } from '#ui/components/Button';
import { MenuCloseIcon, PinIcon, PinOffIcon } from '#ui/components/Icons';
import { ICON_SIZE_MD } from '#ui/design-system/constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { SidePanelHeaderToolbarProps } from './SidePanelHeaderToolbar.types';

export const SidePanelHeaderToolbar = ({
  isBusy = false,
  isPinned,
  onClose,
  onTogglePin,
}: SidePanelHeaderToolbarProps) => {
  const translations = useTranslations();
  const pinButtonTitle = isPinned
    ? translations.sidePanel.unpin
    : translations.sidePanel.pin;

  return (
    <>
      {onTogglePin !== undefined && (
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
      )}
      <Button
        aria-label={translations.sidePanel.close}
        icon={<MenuCloseIcon size={ICON_SIZE_MD} />}
        isBusy={isBusy}
        onClick={onClose}
        size='mini'
        title={translations.common.close}
        variant='ghost'
      />
    </>
  );
};
