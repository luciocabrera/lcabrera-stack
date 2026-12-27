export type CurrencyFormatOptions = {
  readonly currency?: string;
  readonly locale?: string;
};

export type DateFormatOptions = {
  readonly locale?: string;
  readonly preset?: DateFormatPreset;
  /** Left out of a value that is a day without a time, such as `2026-01-01`. */
  readonly timeStyle?: DateFormatPreset;
  /** IANA time zone. Omitted uses the runtime's zone, so SSR and browser can differ. Moves no day without a time. */
  readonly timeZone?: string;
};

export type DateFormatPreset = 'full' | 'long' | 'medium' | 'short';

export type NumberFormatOptions = {
  readonly locale?: string;
  readonly maximumFractionDigits?: number;
  readonly minimumFractionDigits?: number;
  /** `false` writes the digits without group separators. Omitted groups as the locale does. */
  readonly useGrouping?: boolean;
};
