import type { TableLayoutChoice } from '../Table.types';

export const toTableLayoutChoice = (
  props: TableLayoutChoice,
): TableLayoutChoice =>
  props.compactLayout === 'cards'
    ? {
        compactBelow: props.compactBelow,
        compactLayout: props.compactLayout,
        layout: props.layout,
        viewMode: props.viewMode,
        viewSwitchKey: props.viewSwitchKey,
      }
    : { layout: props.layout };
