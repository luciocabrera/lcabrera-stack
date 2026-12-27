export type StockItem = {
  readonly count: number;
  readonly hasPicture: boolean;
  readonly id: string;
  readonly isFragile: boolean;
  readonly name: string;
  readonly shelf: string;
  readonly status: string;
  readonly supplier: string | undefined;
};
