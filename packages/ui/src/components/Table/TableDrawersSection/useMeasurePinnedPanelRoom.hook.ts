import { useResizeObserver } from '#ui/hooks';

import { useTableConfigContextValue } from '../contexts/TableConfig/useTableConfigContextValue.hook';
import { useTableWrapperRef } from '../contexts/TableWrapper';
import { readRootFontSize } from '../utils/readRootFontSize.service';
import { resolvePinnedPanelRoom } from '../utils/resolvePinnedPanelRoom.util';

export const useMeasurePinnedPanelRoom = () => {
  const { metaStore } = useTableConfigContextValue();
  const wrapperRef = useTableWrapperRef();

  useResizeObserver({
    getTarget: () => wrapperRef.current,
    onMeasure: ({ clientWidth }) => {
      const { pinnedPanelRoom: currentRoom } = metaStore.get();
      const pinnedPanelRoom = resolvePinnedPanelRoom({
        currentRoom,
        rootFontSize: readRootFontSize(),
        tableWidth: clientWidth,
      });

      if (pinnedPanelRoom !== currentRoom) metaStore.set({ pinnedPanelRoom });
    },
  });
};
