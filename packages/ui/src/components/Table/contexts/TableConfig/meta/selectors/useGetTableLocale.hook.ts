import { resolveLocale } from '@lcabrera/utils/formatters/resolve-locale.util';

import { useMetaStore } from '#ui/components/Table/contexts/TableConfig/meta/useMetaStore.hook';
import { useLocale } from '#ui/hooks/useLocale.hook';

export const useGetTableLocale = () => {
  const fallback = useLocale();
  const locale = useMetaStore((state) => state.locale);

  return resolveLocale({ fallback, locale });
};
