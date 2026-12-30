import type { TableLayoutChoice } from '../Table.types';

export const toTableLayoutChoice = <TData>(
  props: TableLayoutChoice<TData>,
): TableLayoutChoice<TData> =>
  props.compactLayout === 'cards'
    ? {
        cardFields: props.cardFields,
        compactBelow: props.compactBelow,
        compactLayout: props.compactLayout,
        layout: props.layout,
        viewMode: props.viewMode,
        viewSwitchKey: props.viewSwitchKey,
      }
    : { layout: props.layout };
