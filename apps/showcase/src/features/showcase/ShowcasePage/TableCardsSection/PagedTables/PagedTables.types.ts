export type Loan = {
  readonly borrower: string;
  readonly dueOn: string;
  readonly id: number;
  readonly shelf: string;
  readonly title: string;
};

export type LoanPage = {
  readonly data: readonly Loan[];
  readonly total: number;
};
