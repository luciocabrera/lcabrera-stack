import type { ComponentPropsWithRef } from 'react';

type GetScrollRegionPropsArgs = {
  readonly fallbackLabel: string;
  readonly tableProps?: Pick<
    ComponentPropsWithRef<'table'>,
    'aria-label' | 'aria-labelledby'
  >;
  readonly title?: string;
};

export const getScrollRegionProps = ({
  fallbackLabel,
  tableProps,
  title,
}: GetScrollRegionPropsArgs) => ({
  'aria-label':
    [tableProps?.['aria-label'], title].find((label) => label?.trim()) ??
    fallbackLabel,
  'aria-labelledby': tableProps?.['aria-labelledby'],
  role: 'region',
  tabIndex: 0,
});
