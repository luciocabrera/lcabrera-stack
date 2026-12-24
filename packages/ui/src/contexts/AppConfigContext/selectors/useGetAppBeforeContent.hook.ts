import { useAppConfigContextValue } from '../useAppConfigContextValue.hook';

export const useGetAppBeforeContent = () =>
  useAppConfigContextValue().beforeContent;
