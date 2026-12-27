import { use } from 'react';

import { applyDeclaredRenders } from '#ui/components/Table/utils/applyDeclaredRenders.util';

import { DeclaredColumnsContext } from '../../DeclaredColumnsContext.context';
import { useColumnsStore } from '../useColumnsStore.hook';

export const useGetPinnedColumnPartition = () =>
  applyDeclaredRenders({
    declaredColumns: use(DeclaredColumnsContext),
    partition: useColumnsStore((state) => state.pinnedColumnPartition),
  });
