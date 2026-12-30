export type Visit = {
  readonly customer: string;
  readonly day: string;
  readonly end: string;
  readonly id: number;
  readonly notes: string;
  readonly phone: string;
  readonly price: number;
  readonly start: string;
  readonly status: string;
  readonly work: string;
};

export type VisitPage = {
  readonly data: readonly Visit[];
  readonly total: number;
};
