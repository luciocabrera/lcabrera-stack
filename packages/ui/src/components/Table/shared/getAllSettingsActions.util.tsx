import type { Translations } from '#ui/contexts/TranslationsContext/TranslationsContext.types';

import { EraserIcon, RefreshIcon } from '#ui/components/Icons';
import { ICON_SIZE_MD } from '#ui/design-system/constants';

type GetAllSettingsActionsArgs = {
  readonly onClear: () => void;
  readonly onReset: () => void;
  readonly translations: Pick<
    Translations['common'],
    'clearAllSettings' | 'resetAllSettings'
  >;
};

export const getAllSettingsActions = ({
  onClear,
  onReset,
  translations,
}: GetAllSettingsActionsArgs) => [
  {
    icon: <EraserIcon size={ICON_SIZE_MD} />,
    label: translations.clearAllSettings,
    onClick: onClear,
  },
  {
    icon: <RefreshIcon size={ICON_SIZE_MD} />,
    label: translations.resetAllSettings,
    onClick: onReset,
  },
];
