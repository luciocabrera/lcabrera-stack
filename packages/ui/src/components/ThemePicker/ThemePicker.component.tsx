import type { ChangeEvent } from 'react';

import { use } from 'react';

import { Select } from '#ui/components/Select';
import { LanguageContext } from '#ui/contexts/LanguageContext';
import { useTheme } from '#ui/hooks/useTheme.hook';
import { useTranslations } from '#ui/hooks/useTranslations.hook';
import { getThemeLabel } from '#ui/utils/theme/getThemeLabel.util';

import type { ThemePickerProps } from './ThemePicker.types';

import { THEME_ICONS } from './ThemePicker.constants';

export const ThemePicker = ({
  customStylex,
  isIconOnly = false,
  label,
  language,
  size,
}: ThemePickerProps) => {
  const { navigation } = useTranslations();
  const { language: appLanguage } = use(LanguageContext);
  const { namedThemes, preference } = useTheme();

  if (namedThemes === undefined) return;

  const chosen = namedThemes.options.find(
    ({ key }) => key === namedThemes.chosenKey,
  );

  const icon = chosen?.icon || THEME_ICONS[preference];

  const handleChange = ({ target }: ChangeEvent<HTMLSelectElement>) => {
    namedThemes.chooseTheme(target.value);
  };

  return (
    <Select
      aria-label={label ?? navigation.theme}
      customStylex={customStylex}
      icon={isIconOnly ? icon : undefined}
      onChange={handleChange}
      options={namedThemes.options.map(({ key, label: optionLabel }) => ({
        label: getThemeLabel({
          label: optionLabel,
          language: language ?? appLanguage,
        }),
        value: key,
      }))}
      size={size}
      value={namedThemes.chosenKey}
    />
  );
};
