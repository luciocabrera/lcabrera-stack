import type {
  AgendaEvent,
  AgendaEventPart,
} from '#ui/components/Agenda/Agenda.types';

const toInstant = ({ start }: AgendaEvent) => new Date(start).getTime();

export const getAgendaEventParts = (events: readonly AgendaEvent[]) => {
  const sorted = events.toSorted(
    (first, second) => toInstant(first) - toInstant(second),
  );
  const parts = new Map<string, AgendaEventPart>();

  for (const { groupId, id } of sorted) {
    const group = sorted.filter((event) => event.groupId === groupId);

    if (groupId !== undefined && group.length !== 1) {
      parts.set(id, {
        groupId,
        number: group.findIndex((event) => event.id === id) + 1,
        total: group.length,
      });
    }
  }

  return parts;
};
