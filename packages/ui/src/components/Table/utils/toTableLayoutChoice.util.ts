import type { TableLayoutChoice } from '../Table.types';

export const toTableLayoutChoice = (
  props: TableLayoutChoice,
): TableLayoutChoice =>
  props.layout === 'static'
    ? { compactLayout: props.compactLayout, layout: props.layout }
    : { layout: props.layout };
