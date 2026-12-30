import { use } from 'react';

import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { useGetTableChoices } from '#ui/components/Table/hooks/useGetTableChoices.hook';
import { useSetGlobalTableDisplayPreferences } from '#ui/contexts/GlobalSettingsContext/actions';
import { useGlobalSettingsContextValue } from '#ui/contexts/GlobalSettingsContext/useGlobalSettingsContextValue.hook';

import { useTableDrawerContextValue } from '../useTableDrawerContextValue.hook';
import { toTableChoicesPatch } from './toTableChoicesPatch.util';

export const useSaveTableChoices = () => {
  const presentation = use(TablePresentationContext);
  const current = useGetTableChoices();
  const { choicesStore } = useTableDrawerContextValue();
  const { settingsStore } = useGlobalSettingsContextValue();
  const setTableDisplay = useSetGlobalTableDisplayPreferences();

  return () => {
    const patch = toTableChoicesPatch({
      current,
      draft: choicesStore.get(),
      presentation,
      saved: settingsStore.get().tableDisplay,
    });

    if (Object.keys(patch).length === 0) return;

    setTableDisplay(patch);
  };
};
