import { MS_PER_DAY } from '#ui/components/Agenda/Agenda.constants';

import { getZonedWallTime } from './getZonedWallTime.util';

type ToZonedInstantArgs = {
  readonly timeZone: string;
  readonly wallTime: number;
};

export const toZonedInstant = ({ timeZone, wallTime }: ToZonedInstantArgs) => {
  const offsetAt = (instant: number) =>
    getZonedWallTime({ instant, timeZone }) - instant;
  const earlierOffset = offsetAt(wallTime - MS_PER_DAY);
  const laterOffset = offsetAt(wallTime + MS_PER_DAY);
  const matches = [earlierOffset, laterOffset]
    .map((offset) => wallTime - offset)
    .filter((instant) => getZonedWallTime({ instant, timeZone }) === wallTime);

  return matches.length === 0 ? wallTime - earlierOffset : Math.min(...matches);
};
