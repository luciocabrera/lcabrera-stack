import * as stylex from '@stylexjs/stylex';
import { use, useRef } from 'react';

import { FormField } from '#ui/components/Form/FormField/FormField.component';
import { scrollRoom } from '#ui/design-system/tokens/scrollRoom.stylex';
import { useScrollBarWidth } from '#ui/hooks/useScrollBarWidth.hook';

import type { RenderFieldsFn } from '../contexts/FormFieldsRendererContext/FormFieldsRendererContext.types';
import type { FormFieldsListProps } from './FormFieldsList.types';

import { FormFieldsRendererContext } from '../contexts/FormFieldsRendererContext/FormFieldsRendererContext.context';
import { FormFieldGroup } from '../FormFieldGroup/FormFieldGroup.component';
import { FormFieldRow } from '../FormFieldRow/FormFieldRow.component';
import { FormFieldTabs } from '../FormFieldTabs/FormFieldTabs.component';
import { getFieldKey } from '../utils/getFieldKey.util';
import { hasScrollOwningChild } from '../utils/hasScrollOwningChild.util';
import { styles } from './FormFieldsList.stylex';

const renderNestedFields: RenderFieldsFn = (nested) => (
  <FormFieldsList fields={nested} />
);

export const FormFieldsList = <TValues extends Record<string, unknown>>({
  fields,
}: FormFieldsListProps<TValues>) => {
  const isNested = use(FormFieldsRendererContext) !== undefined;
  const isRoot = !isNested;
  const isScrollRegion = isRoot && !hasScrollOwningChild(fields);
  const ref = useRef<HTMLDivElement>(null);
  const barWidth = useScrollBarWidth({ isEnabled: isScrollRegion, ref });

  return (
    <FormFieldsRendererContext value={renderNestedFields}>
      <div
        ref={isScrollRegion ? ref : undefined}
        {...stylex.props(
          styles.stack,
          isRoot && styles.region,
          isScrollRegion && styles.scroll,
          barWidth !== undefined && scrollRoom.bothEdges,
          barWidth !== undefined && styles.room(barWidth),
        )}
      >
        {fields.map((field) => {
          const key = getFieldKey(field);

          switch (field.type) {
            case 'group': {
              return <FormFieldGroup field={field} key={key} />;
            }
            case 'row': {
              return <FormFieldRow field={field} key={key} />;
            }
            case 'tab': {
              return <FormFieldTabs field={field} key={key} />;
            }
            default: {
              return <FormField field={field} key={key} />;
            }
          }
        })}
      </div>
    </FormFieldsRendererContext>
  );
};
