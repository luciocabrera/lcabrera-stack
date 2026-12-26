import type { SelectProps } from '#ui/components/Select';

export type ThemePickerProps = Pick<SelectProps, 'customStylex' | 'size'> & {
  /** Draws an icon in a 44px square. The name stays for assistive technology. */
  readonly isIconOnly?: boolean;
  /** The picker's text name. Defaults to `navigation.theme` in the translations, `Theme` in English. */
  readonly label?: string;
  /** BCP 47 tag the theme labels are read in. Defaults to the language of `AppProviders`. */
  readonly language?: string;
};
