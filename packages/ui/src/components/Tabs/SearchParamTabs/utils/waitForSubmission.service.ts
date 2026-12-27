import type { DataRouter } from 'react-router';

import { hasSubmissionLanded } from './hasSubmissionLanded.util';
import { isSubmission } from './isSubmission.util';

type SubmissionResult = {
  readonly hasLanded: boolean;
};

export const waitForSubmission = (
  router: Pick<DataRouter, 'state' | 'subscribe'>,
) =>
  new Promise<SubmissionResult>((resolve) => {
    const { location: startLocation } = router.state;
    let submittedLocation = router.state.navigation.location;

    const unsubscribe = router.subscribe((state) => {
      if (isSubmission(state.navigation.formMethod)) {
        submittedLocation = state.navigation.location;

        return;
      }

      unsubscribe();
      resolve({
        hasLanded: hasSubmissionLanded({
          errors: state.errors,
          historyAction: state.historyAction,
          location: state.location,
          startLocation,
          submittedLocation,
        }),
      });
    });
  });
