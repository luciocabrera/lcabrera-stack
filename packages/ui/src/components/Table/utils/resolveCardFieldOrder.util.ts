import type { TableCard } from './resolveTableCards.util';

type ResolveCardFieldOrderArgs = Pick<TableCard, 'isLead' | 'slot'> & {
  readonly index: number;
};

const FIRST_LINE_START = -1000;

const FIELDS_START = 3;

export const resolveCardFieldOrder = ({
  index,
  isLead,
  slot,
}: ResolveCardFieldOrderArgs) => {
  if (slot === 'actions') return;

  return (isLead || slot === 'aside' ? FIRST_LINE_START : FIELDS_START) + index;
};
