import { use } from 'react';

import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';

export const useHasTableCards = () =>
  use(TablePresentationContext).compactLayout === 'cards';
