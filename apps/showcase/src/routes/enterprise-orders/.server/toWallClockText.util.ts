import { toDayText } from '@lcabrera/server/db/to-day-text.util';

export const toWallClockText = (date: Date) =>
  `${toDayText(date)} ${date.toTimeString().slice(0, 8)}`;
