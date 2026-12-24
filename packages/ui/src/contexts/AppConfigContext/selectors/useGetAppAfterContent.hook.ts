import { useAppConfigContextValue } from '../useAppConfigContextValue.hook';

export const useGetAppAfterContent = () =>
  useAppConfigContextValue().afterContent;
