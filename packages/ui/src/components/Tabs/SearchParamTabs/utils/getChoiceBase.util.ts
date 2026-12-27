import type { DataRouter, Location } from 'react-router';

type GetChoiceBaseArgs = {
  readonly location: Location<unknown>;
  readonly routerState:
    | Pick<DataRouter['state'], 'location' | 'navigation'>
    | undefined;
};

export const getChoiceBase = ({ location, routerState }: GetChoiceBaseArgs) => {
  const current: Location<unknown> = routerState?.location ?? location;
  const pending =
    routerState?.navigation.state === 'loading'
      ? routerState.navigation
      : undefined;

  if (pending?.location.pathname === current.pathname) {
    return {
      isLeavingPage: false,
      search: pending.location.search,
      shouldReplace: pending.historyAction !== 'PUSH',
      state: pending.location.state as unknown,
    };
  }

  return {
    isLeavingPage: pending !== undefined,
    search: current.search,
    shouldReplace: true,
    state: current.state,
  };
};
