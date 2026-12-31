import type { RefObject } from 'react';

import { use, useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react';

import type { RestoredScroll } from '#ui/hooks/useRestorableVirtualization.hook';

import type { TableScrollSession } from './utils/startTableScrollSession.service';

import { DeclaredColumnsContext } from '../contexts/TableConfig/DeclaredColumnsContext.context';
import { useGetTablePersistenceKey } from '../contexts/TableConfig/meta/selectors';
import { useGetTableIsLoading } from '../contexts/TableData/data/selectors';
import { useRouterEntry } from './useRouterEntry.hook';
import { useScrollResetAfterLoad } from './useScrollResetAfterLoad.hook';
import { getTableScrollMemory } from './utils/getTableScrollMemory.service';
import { startTableScrollSession } from './utils/startTableScrollSession.service';

type UseTableScrollRestorationArgs = {
  readonly containerRef: RefObject<HTMLDivElement | null>;
  readonly isEnabled?: boolean;
  readonly isResetAfterLoad?: boolean;
  readonly onRestore?: (restored: RestoredScroll) => void;
};

export const useTableScrollRestoration = ({
  containerRef,
  isEnabled = true,
  isResetAfterLoad = true,
  onRestore,
}: UseTableScrollRestorationArgs) => {
  const { location, navigator } = useRouterEntry();
  const isLoading = useGetTableIsLoading();
  const persistenceKey = useGetTablePersistenceKey();
  const columnKeys = use(DeclaredColumnsContext)?.map(({ key }) => key);
  const signature = JSON.stringify([persistenceKey, columnKeys]);
  const hasLoadedRef = useRef(false);
  const sessionRef = useRef<TableScrollSession | undefined>(undefined);

  const readLoadPhase = useEffectEvent(() => {
    if (!isLoading) return 'loaded';

    return hasLoadedRef.current ? 'refresh' : 'first-load';
  });

  useLayoutEffect(() => {
    const box = containerRef.current;

    if (!isEnabled || !box || !location) return;

    const session = startTableScrollSession({
      box,
      location,
      memory: getTableScrollMemory(navigator),
      onRestore,
      readLoadPhase: () => readLoadPhase(),
      signature,
    });

    sessionRef.current = session;

    return () => {
      session.end();
      sessionRef.current = undefined;
    };
  }, [containerRef, isEnabled, location, navigator, onRestore, signature]);

  useEffect(() => {
    if (isLoading) return;

    hasLoadedRef.current = true;
    sessionRef.current?.save();
  }, [isLoading]);

  const startAtTop = () => {
    const session = sessionRef.current;

    if (session?.takeRestoredLoad()) return;

    session?.letGo();
    containerRef.current?.scrollTo({ behavior: 'auto', left: 0, top: 0 });
    session?.save();
  };

  useScrollResetAfterLoad({
    isEnabled: isEnabled && isResetAfterLoad,
    startAtTop,
  });
};
