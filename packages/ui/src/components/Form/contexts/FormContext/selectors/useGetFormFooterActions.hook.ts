import type { FormFooterAction } from '#ui/components/Form/Form.types';

import { useMetaStore } from '#ui/components/Form/contexts/FormContext/useMetaStore.hook';

export const useGetFormFooterActions = () =>
  useMetaStore<readonly FormFooterAction<Record<string, unknown>>[]>(
    (state) => state.footerActions,
  );
