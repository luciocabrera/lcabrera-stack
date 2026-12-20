import { NO_ACTIVE_INDEX } from '../contexts/VirtualListContext.constants';

type GetFirstMatchIndexArgs = {
  readonly searchTerm: string;
  readonly shouldShowSelectAll: boolean;
  readonly totalItems: number;
};

export const getFirstMatchIndex = ({
  searchTerm,
  shouldShowSelectAll,
  totalItems,
}: GetFirstMatchIndexArgs) => {
  if (searchTerm === '' || totalItems === 0) return NO_ACTIVE_INDEX;

  return shouldShowSelectAll ? 1 : 0;
};
