import type { DataRouter, Location } from 'react-router';

import { isNewRedirect } from '#ui/utils/isNewRedirect.util';

type HasSubmissionLandedArgs = Pick<
  DataRouter['state'],
  'errors' | 'historyAction' | 'location'
> & {
  readonly startLocation: Location;
  readonly submittedLocation: Location | undefined;
};

export const hasSubmissionLanded = ({
  errors,
  historyAction,
  location,
  startLocation,
  submittedLocation,
}: HasSubmissionLandedArgs) => {
  const isLocationOfSubmission =
    location === submittedLocation ||
    isNewRedirect({ historyAction, location, startLocation });

  return (
    errors === null &&
    isLocationOfSubmission &&
    location.pathname === startLocation.pathname
  );
};
