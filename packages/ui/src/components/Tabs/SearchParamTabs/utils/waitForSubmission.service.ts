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
    const { pathname } = router.state.location;
    let submittedLocation = router.state.navigation.location;

    const unsubscribe = router.subscribe(({ errors, location, navigation }) => {
      if (isSubmission(navigation.formMethod)) {
        submittedLocation = navigation.location;

        return;
      }

      unsubscribe();
      resolve({
        hasLanded: hasSubmissionLanded({
          errors,
          location,
          pathname,
          submittedLocation,
        }),
      });
    });
  });
