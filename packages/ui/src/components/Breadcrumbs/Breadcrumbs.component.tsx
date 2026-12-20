import * as stylex from '@stylexjs/stylex';

import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { BreadcrumbsProps } from './Breadcrumbs.types';

import { styles } from './Breadcrumbs.stylex';
import { BreadcrumbsItem } from './BreadcrumbsItem/BreadcrumbsItem.component';
import { toBreadcrumbEntries } from './utils/toBreadcrumbEntries.util';

export const Breadcrumbs = ({ items, label }: BreadcrumbsProps) => {
  const { navigation } = useTranslations();

  if (items.length === 0) return;

  return (
    <nav aria-label={label ?? navigation.breadcrumb}>
      <ol {...stylex.props(styles.list)}>
        {toBreadcrumbEntries(items).map(({ identity, isCurrent, item }) => (
          <BreadcrumbsItem isCurrent={isCurrent} item={item} key={identity} />
        ))}
      </ol>
    </nav>
  );
};
