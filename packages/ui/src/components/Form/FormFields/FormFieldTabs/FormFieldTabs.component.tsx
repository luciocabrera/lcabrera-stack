import * as stylex from '@stylexjs/stylex';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import type { FieldNode } from '#ui/components/Form/Form.types';

import {
  useGetAccessorToFocus,
  useGetFormFields,
} from '#ui/components/Form/contexts/FormContext/selectors';
import { useFormFieldsRendererContext } from '#ui/components/Form/FormFields/contexts/FormFieldsRendererContext/useFormFieldsRendererContext.hook';
import { findTabLabel } from '#ui/components/Form/FormFields/utils/findTabLabel.util';
import { hasScrollOwningChild } from '#ui/components/Form/FormFields/utils/hasScrollOwningChild.util';
import { Tabs } from '#ui/components/Tabs';
import { TabsCompletePanelsContext } from '#ui/components/Tabs/contexts/TabsCompletePanelsContext/TabsCompletePanelsContext.context';
import { TabsSharedEdgesContext } from '#ui/components/Tabs/contexts/TabsSharedEdgesContext/TabsSharedEdgesContext.context';

import type { FormFieldTabsProps } from './FormFieldTabs.types';

import { styles } from './FormFieldTabs.stylex';

export const FormFieldTabs = <TValues extends Record<string, unknown>>({
  field,
}: FormFieldTabsProps<TValues>) => {
  const renderFields = useFormFieldsRendererContext();
  const [ownTab, setOwnTab] = useState(field.tabs[0]?.label);
  const accessorToFocus = useGetAccessorToFocus();
  const tabToShow = findTabLabel({ accessor: accessorToFocus, field });
  const rootFields = useGetFormFields();
  const isScrollOwner =
    hasScrollOwningChild(rootFields) && rootFields[0] === field;
  const isRootNode = rootFields.includes(field);
  const isControlled = field.selectedTab !== undefined;
  const shownTab = isControlled ? field.selectedTab : ownTab;
  const committedTab = useRef(shownTab);
  const reportTab = useEffectEvent((label: string) => {
    field.onSelectedTabChange?.(label);
  });

  if (tabToShow !== undefined && tabToShow !== ownTab) {
    setOwnTab(tabToShow);
  }

  useEffect(() => {
    if (tabToShow === undefined || tabToShow === committedTab.current) return;

    reportTab(tabToShow);
  }, [tabToShow]);

  useEffect(() => {
    committedTab.current = shownTab;
  });

  const handleSelectTab = (label: string) => {
    if (label === shownTab) return;
    setOwnTab(label);
    field.onSelectedTabChange?.(label);
  };

  return (
    <TabsCompletePanelsContext value>
      <TabsSharedEdgesContext value={isScrollOwner}>
        <Tabs
          onSelectTab={handleSelectTab}
          selectedTab={shownTab}
          shouldFillHeight={isScrollOwner}
          tabs={field.tabs.map((tab) => ({
            children: (
              <div
                {...stylex.props(
                  styles.panel,
                  isScrollOwner && styles.scrollEnd,
                )}
              >
                {tab.notice}
                {tab.fields.length === 0
                  ? undefined
                  : renderFields(
                      tab.fields as readonly FieldNode<
                        Record<string, unknown>
                      >[],
                    )}
              </div>
            ),
            hasPadding: !isRootNode,
            header:
              tab.badge === undefined ? (
                tab.label
              ) : (
                <>
                  {tab.label} {tab.badge}
                </>
              ),
            key: tab.label,
          }))}
        />
      </TabsSharedEdgesContext>
    </TabsCompletePanelsContext>
  );
};
