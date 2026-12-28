import type { ColorFieldDef } from '#ui/components/Form/Form.types';

import type { ChoiceFieldArgs } from './choiceField.util';

import { choiceField } from './choiceField.util';

export type ColorFieldArgs<TValues extends Record<string, unknown>> = Omit<
  ChoiceFieldArgs<TValues, 'color'>,
  'type'
> &
  Pick<ColorFieldDef<TValues>, 'hasCustomColor' | 'previewText'>;

export const colorField = <TValues extends Record<string, unknown>>({
  hasCustomColor,
  previewText,
  ...args
}: ColorFieldArgs<TValues>) => ({
  ...choiceField<TValues, 'color'>({ ...args, type: 'color' }),
  ...(hasCustomColor !== undefined && { hasCustomColor }),
  ...(previewText !== undefined && { previewText }),
});
