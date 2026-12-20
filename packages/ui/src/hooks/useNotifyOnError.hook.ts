import { useEffect, useEffectEvent } from 'react';

import { useNotifyAction } from '#ui/contexts/NotificationContext/actions';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

const NOTIFY_ON_ERROR_DURATION_MS = 10_000;

export const useNotifyOnError = (error: unknown) => {
  const { errors } = useTranslations();
  const notify = useNotifyAction();

  const notifyError = useEffectEvent(() => {
    notify({
      durationMs: NOTIFY_ON_ERROR_DURATION_MS,
      message: errors.notification,
      title: errors.notificationTitle,
      variant: 'error',
    });
  });

  useEffect(() => {
    if (error === undefined) return;

    notifyError();
  }, [error]);
};
