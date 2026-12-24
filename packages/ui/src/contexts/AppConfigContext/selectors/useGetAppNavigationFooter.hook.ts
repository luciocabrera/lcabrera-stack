import { useAppConfigContextValue } from '../useAppConfigContextValue.hook';

export const useGetAppNavigationFooter = () =>
  useAppConfigContextValue().navigationFooter;
