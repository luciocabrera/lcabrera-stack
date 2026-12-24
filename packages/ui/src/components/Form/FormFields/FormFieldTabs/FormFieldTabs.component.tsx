import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';

import type { FieldNode } from '#ui/components/Form/Form.types';

import {
  useGetAccessorToFocus,
  useGetFormFields,
} from '#ui/components/Form/contexts/FormContext/selectors';
import { useFormFieldsRendererContext } from '#ui/components/Form/FormFields/contexts/FormFieldsRendererContext/useFormFieldsRendererContext.hook';
import { findTabLabel } from '#ui/components/Form/FormFields/utils/findTabLabel.util';
import { hasScrollOwningChild } from '#ui/components/Form/FormFields/utils/hasScrollOwningChild.util';
import { Tabs } from '#ui/components/Tabs';

import type { FormFieldTabsProps } from './FormFieldTabs.types';

import { styles } from './FormFieldTabs.stylex';

export const FormFieldTabs = <TValues extends Record<string, unknown>>({
  field,
}: FormFieldTabsProps<TValues>) => {
  const renderFields = useFormFieldsRendererContext();
  const [selectedTab, setSelectedTab] = useState(field.tabs[0]?.label);
  const accessorToFocus = useGetAccessorToFocus();
  const tabToShow = findTabLabel({ accessor: accessorToFocus, field });
  const rootFields = useGetFormFields();
  const isScrollOwner =
    hasScrollOwningChild(rootFields) && rootFields[0] === field;

  if (tabToShow !== undefined && tabToShow !== selectedTab) {
    setSelectedTab(tabToShow);
  }

  return (
    <Tabs
      onSelectTab={setSelectedTab}
      selectedTab={selectedTab}
      shouldFillHeight={isScrollOwner}
      tabs={field.tabs.map((tab) => ({
        children: (
          <div
            {...stylex.props(styles.panel, isScrollOwner && styles.scrollEnd)}
          >
            {renderFields(
              tab.fields as readonly FieldNode<Record<string, unknown>>[],
            )}
          </div>
        ),
        header: tab.label,
        key: tab.label,
      }))}
    />
  );
};
