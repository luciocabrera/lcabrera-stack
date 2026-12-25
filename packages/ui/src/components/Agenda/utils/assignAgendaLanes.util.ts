import type { AgendaInterval } from '#ui/components/Agenda/Agenda.types';

export const assignAgendaLanes = <Interval extends AgendaInterval>(
  intervals: readonly Interval[],
) => {
  const ordered = intervals
    .map((interval, index) => ({ ...interval, index }))
    .toSorted((a, b) => a.start - b.start || b.end - a.end);
  const laneOf = new Map<number, number>();
  const lanesOf = new Map<number, number>();
  let cluster: number[] = [];
  let laneEnds: number[] = [];
  let clusterEnd = Number.NEGATIVE_INFINITY;

  const closeCluster = () => {
    for (const index of cluster) lanesOf.set(index, laneEnds.length);
    cluster = [];
    laneEnds = [];
  };

  for (const { end, index, start } of ordered) {
    if (start >= clusterEnd) closeCluster();

    const free = laneEnds.findIndex((laneEnd) => laneEnd <= start);
    const lane = free === -1 ? laneEnds.length : free;

    laneEnds[lane] = end;
    laneOf.set(index, lane);
    cluster.push(index);
    clusterEnd = Math.max(clusterEnd, end);
  }

  closeCluster();

  return intervals.map((interval, index) => ({
    ...interval,
    lane: laneOf.get(index) ?? 0,
    lanes: lanesOf.get(index) ?? 1,
  }));
};
