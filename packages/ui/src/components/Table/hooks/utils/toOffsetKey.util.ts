import type { Location } from 'react-router';

export type TableEntryArgs = {
  readonly location: Location;
  readonly table: string;
};

export const toOffsetKey = ({ location, table }: TableEntryArgs) =>
  `${location.key}/${table}`;
