import { useState } from 'react';

import type { FieldNode } from '#ui/components/Form/Form.types';

import { useGetAccessorToFocus } from '#ui/components/Form/contexts/FormContext/selectors';
import { useFormFieldsRendererContext } from '#ui/components/Form/FormFields/contexts/FormFieldsRendererContext/useFormFieldsRendererContext.hook';
import { findTabLabel } from '#ui/components/Form/FormFields/utils/findTabLabel.util';
import { Tabs } from '#ui/components/Tabs';

import type { FormFieldTabsProps } from './FormFieldTabs.types';

export const FormFieldTabs = <TValues extends Record<string, unknown>>({
  field,
}: FormFieldTabsProps<TValues>) => {
  const renderFields = useFormFieldsRendererContext();
  const [selectedTab, setSelectedTab] = useState(field.tabs[0]?.label);
  const accessorToFocus = useGetAccessorToFocus();
  const tabToShow = findTabLabel({ accessor: accessorToFocus, field });

  if (tabToShow !== undefined && tabToShow !== selectedTab) {
    setSelectedTab(tabToShow);
  }

  return (
    <Tabs
      onSelectTab={setSelectedTab}
      selectedTab={selectedTab}
      tabs={field.tabs.map((tab) => ({
        children: renderFields(
          tab.fields as readonly FieldNode<Record<string, unknown>>[],
        ),
        header: tab.label,
        key: tab.label,
      }))}
    />
  );
};
