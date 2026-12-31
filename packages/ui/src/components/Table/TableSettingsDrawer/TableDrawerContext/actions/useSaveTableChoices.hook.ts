import { use } from 'react';

import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { useGetTableChoices } from '#ui/components/Table/hooks/useGetTableChoices.hook';
import { useQuickFilterBar } from '#ui/components/Table/hooks/useQuickFilterBar.hook';
import { useSetGlobalTableDisplayPreferences } from '#ui/contexts/GlobalSettingsContext/actions';
import { useGlobalSettingsContextValue } from '#ui/contexts/GlobalSettingsContext/useGlobalSettingsContextValue.hook';

import { useTableDrawerContextValue } from '../useTableDrawerContextValue.hook';
import { toQuickFiltersPatch } from './toQuickFiltersPatch.util';
import { toTableChoicesPatch } from './toTableChoicesPatch.util';

export const useSaveTableChoices = () => {
  const presentation = use(TablePresentationContext);
  const current = useGetTableChoices();
  const { defaultChoices } = useQuickFilterBar();
  const { choicesStore } = useTableDrawerContextValue();
  const { settingsStore } = useGlobalSettingsContextValue();
  const setTableDisplay = useSetGlobalTableDisplayPreferences();

  return () => {
    const draft = choicesStore.get();
    const saved = settingsStore.get().tableDisplay;
    const patch = {
      ...toTableChoicesPatch({ current, draft, presentation, saved }),
      ...toQuickFiltersPatch({
        current: current.quickFilters,
        defaults: defaultChoices,
        draft: draft.quickFilters,
        key: presentation.quickFiltersKey,
        saved: saved.quickFilters,
      }),
    };

    if (Object.keys(patch).length === 0) return;

    setTableDisplay(patch);
  };
};
