import { use } from 'react';

import { useMetaStore } from '#ui/components/Table/contexts/TableConfig/meta/useMetaStore.hook';
import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';

export const useGetTableIsStriped = () => {
  const { isStriped } = use(TablePresentationContext);

  return useMetaStore<boolean>((state) => state.isStriped ?? isStriped);
};
