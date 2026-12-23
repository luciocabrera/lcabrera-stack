import * as stylex from '@stylexjs/stylex';

import {
  ListAllIcon,
  ListCheckedIcon,
  ListUncheckedIcon,
} from '#ui/components/Icons';
import { ICON_SIZE_MD } from '#ui/design-system/constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import {
  useGetIsLoading,
  useGetIsLoadingMore,
  useGetLoadedCount,
  useGetSelectedCount,
  useGetTotalCount,
} from '../contexts/data/selectors';
import {
  useGetHasCheckboxes,
  useGetShouldShowLoadedCount,
} from '../contexts/list/selectors';
import { ListFilterModeButton } from './ListFilterModeButton';
import { styles } from './VirtualListFooter.stylex';

const MODES = ['all', 'selected', 'unselected'] as const;

export const VirtualListFooter = () => {
  const translations = useTranslations();
  const hasCheckboxes = useGetHasCheckboxes();
  const isLoading = useGetIsLoading();
  const isLoadingMore = useGetIsLoadingMore();
  const loadedCount = useGetLoadedCount();
  const selectedCount = useGetSelectedCount();
  const shouldShowLoadedCount = useGetShouldShowLoadedCount();
  const totalCount = useGetTotalCount();

  if (loadedCount === 0 || !(shouldShowLoadedCount || hasCheckboxes)) return;
  const modeConfig = {
    all: {
      count: loadedCount,
      icon: <ListAllIcon size={ICON_SIZE_MD} />,
      tooltip: translations.select.showAll,
    },
    selected: {
      count: selectedCount,
      icon: <ListCheckedIcon size={ICON_SIZE_MD} />,
      tooltip: translations.select.showSelected,
    },
    unselected: {
      count: loadedCount - selectedCount,
      icon: <ListUncheckedIcon size={ICON_SIZE_MD} />,
      tooltip: translations.select.showUnselected,
    },
  } as const;
  return (
    <div {...stylex.props(styles.footer)}>
      {shouldShowLoadedCount && (
        <p {...stylex.props(styles.loadedCount)}>
          {translations.select.loaded({
            count: loadedCount,
            ...(totalCount &&
              Number.isFinite(totalCount) && { total: totalCount }),
          })}
          {isLoading && ` — ${translations.select.loading}`}
          {isLoadingMore && ` — ${translations.select.loadingMore}`}
        </p>
      )}
      {hasCheckboxes && (
        <div {...stylex.props(styles.listFilterGroup)}>
          {MODES.map((mode) => {
            const { count, icon, tooltip } = modeConfig[mode];
            return (
              <ListFilterModeButton
                count={count}
                icon={icon}
                key={mode}
                mode={mode}
                tooltip={tooltip}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
