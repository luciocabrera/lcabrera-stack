export type Delivery = {
  readonly customer: string;
  readonly id: string;
  readonly isExpress: boolean;
  readonly notes: string;
  readonly parcel: string;
  readonly placedOn: string;
  readonly route: string;
  readonly status: string;
  readonly total: number;
};
