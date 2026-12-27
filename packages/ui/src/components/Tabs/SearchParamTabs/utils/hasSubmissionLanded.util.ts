import type { DataRouter, Location } from 'react-router';

type HasSubmissionLandedArgs = Pick<
  DataRouter['state'],
  'errors' | 'location'
> & {
  readonly pathname: string;
  readonly submittedLocation: Location | undefined;
};

export const hasSubmissionLanded = ({
  errors,
  location,
  pathname,
  submittedLocation,
}: HasSubmissionLandedArgs) => {
  const isLocationOfSubmission = location === submittedLocation;

  return (
    errors === null && isLocationOfSubmission && location.pathname === pathname
  );
};
