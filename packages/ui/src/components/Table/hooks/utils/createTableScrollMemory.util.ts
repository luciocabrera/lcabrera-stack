import type { Location } from 'react-router';

type ClaimTableArgs = {
  readonly box: HTMLElement;
  readonly signature: string;
};

type SaveOffsetArgs = TableEntryArgs & {
  readonly isSettled: boolean;
  readonly top: number;
};

type TableClaim = {
  readonly ordinal: number;
  readonly signatureId: number;
};

type TableEntryArgs = {
  readonly location: Location;
  readonly table: string;
};

const toOffsetKey = ({ location, table }: TableEntryArgs) =>
  `${location.key}/${table}`;

export const createTableScrollMemory = () => {
  const boxes = new Map<HTMLElement, TableClaim>();
  const offsets = new Map<string, number>();
  const signatureIds = new Map<string, number>();
  const settledTables = new WeakMap<Location, Set<string>>();

  const claimTable = ({ box, signature }: ClaimTableArgs) => {
    const signatureId = signatureIds.get(signature) ?? signatureIds.size;
    const twins = [...boxes].filter(
      ([, claim]) => claim.signatureId === signatureId,
    );
    const taken = new Set(twins.map(([, claim]) => claim.ordinal));
    let ordinal = twins.filter(
      ([twin]) =>
        (twin.compareDocumentPosition(box) &
          Node.DOCUMENT_POSITION_FOLLOWING) !==
        0,
    ).length;

    while (taken.has(ordinal)) ordinal += 1;

    signatureIds.set(signature, signatureId);
    boxes.set(box, { ordinal, signatureId });

    return `${String(signatureId)}.${String(ordinal)}`;
  };

  const readOffset = ({ location, table }: TableEntryArgs) =>
    settledTables.get(location)?.has(table)
      ? undefined
      : offsets.get(toOffsetKey({ location, table }));

  const releaseTable = (box: HTMLElement) => {
    boxes.delete(box);
  };

  const saveOffset = ({ isSettled, location, table, top }: SaveOffsetArgs) => {
    offsets.set(toOffsetKey({ location, table }), top);

    if (!isSettled) return;

    const settled = settledTables.get(location) ?? new Set<string>();

    settled.add(table);
    settledTables.set(location, settled);
  };

  return { claimTable, readOffset, releaseTable, saveOffset };
};

export type TableScrollMemory = ReturnType<typeof createTableScrollMemory>;
