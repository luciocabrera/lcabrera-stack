import type { TableLayoutChoice } from '../Table.types';

export const toTableLayoutChoice = (
  props: TableLayoutChoice,
): TableLayoutChoice =>
  props.compactLayout === 'cards'
    ? {
        compactBelow: props.compactBelow,
        compactLayout: props.compactLayout,
        layout: props.layout,
      }
    : { layout: props.layout };
