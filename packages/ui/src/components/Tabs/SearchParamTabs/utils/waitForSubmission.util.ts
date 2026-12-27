import type { DataRouter } from 'react-router';

import { isSubmission } from './isSubmission.util';

type SubmissionResult = {
  readonly isOnPageWithoutError: boolean;
};

export const waitForSubmission = (
  router: Pick<DataRouter, 'state' | 'subscribe'>,
) =>
  new Promise<SubmissionResult>((resolve) => {
    const { pathname } = router.state.location;
    let submission = router.state.navigation;

    const unsubscribe = router.subscribe(({ errors, location, navigation }) => {
      if (isSubmission(navigation.formMethod)) {
        submission = navigation;

        return;
      }

      unsubscribe();
      resolve({
        isOnPageWithoutError:
          errors === null &&
          location === submission.location &&
          location.pathname === pathname,
      });
    });
  });
