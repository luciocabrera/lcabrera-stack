import type { AgendaHeaderCellProps } from '#ui/components/Agenda/AgendaHeaderCell/AgendaHeaderCell.types';

export type AgendaHeaderTextProps = Pick<
  AgendaHeaderCellProps,
  'children' | 'focus' | 'headerKey' | 'text'
>;
