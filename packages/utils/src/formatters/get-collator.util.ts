import { getDefaultLocale } from './get-default-locale.util';
import { memoizeByKey } from './memoize-by-key.util';
import { resolveLocale } from './resolve-locale.util';

type CreateCollatorArgs = Pick<GetCollatorArgs, 'options'> & {
  readonly locale: string;
};

type GetCollatorArgs = {
  readonly locale?: string;
  readonly options?: Intl.CollatorOptions;
};

const readCollator = memoizeByKey({
  create: ({ locale, options }: CreateCollatorArgs) =>
    new Intl.Collator([locale, getDefaultLocale()], options),
  toKey: JSON.stringify,
});

export const getCollator = ({ locale, options }: GetCollatorArgs) =>
  readCollator({ locale: resolveLocale({ locale }), options });
