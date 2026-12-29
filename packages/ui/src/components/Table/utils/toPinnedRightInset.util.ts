import { tablePinVars } from '../TableBase/tablePins.stylex';

export const toPinnedRightInset = (offset: number) =>
  offset === 0
    ? '0px'
    : `calc(${offset}px + ${tablePinVars.actionsExtraWidth})`;
