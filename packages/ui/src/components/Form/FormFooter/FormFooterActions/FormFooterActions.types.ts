import type { FormFooterProps } from '../FormFooter.types';

export type FormFooterActionsProps = Pick<
  FormFooterProps,
  'children' | 'ref'
> & {
  readonly onCancelClick: (isDirty: boolean) => void;
};
