import { AGENDA } from '#ui/components/Agenda/Agenda.constants';

export const readAgendaTargetKey = (element: EventTarget) =>
  element instanceof Element
    ? (element.getAttribute(AGENDA.targetAttribute) ?? undefined)
    : undefined;
