export type StockItem = {
  readonly changes: readonly string[];
  readonly count: number;
  readonly countedOn: string;
  readonly hasPicture: boolean;
  readonly isFragile: boolean;
  readonly name: string;
  readonly shelf: string;
  readonly status: string;
  readonly supplier: string | undefined;
};
