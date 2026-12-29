import type { TableContentProps } from '../../TableContent/TableContent.types';

export type TableStaticHeadingProps = Pick<
  TableContentProps<Record<string, unknown>, unknown>,
  'actions' | 'icon'
>;
