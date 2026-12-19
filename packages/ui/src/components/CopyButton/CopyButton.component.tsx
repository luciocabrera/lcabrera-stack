import { useState } from 'react';

import { Button } from '#ui/components/Button';
import { CheckIcon, CopyIcon } from '#ui/components/Icons';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { CopyButtonProps } from './CopyButton.types';

const CONFIRMATION_DURATION_MS = 1500;

export const CopyButton = ({ label, value }: CopyButtonProps) => {
  const { copy } = useTranslations();
  const idleLabel = label ?? copy.copy;
  const [isCopied, setIsCopied] = useState(false);

  const copyValue = async () => {
    await navigator.clipboard.writeText(value);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), CONFIRMATION_DURATION_MS);
  };

  const handleClick = () => {
    void copyValue();
  };

  return (
    <Button
      aria-label={isCopied ? copy.copied : idleLabel}
      icon={isCopied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
      isIconOnly
      onClick={handleClick}
      size='sm'
      tooltipContent={isCopied ? copy.copiedTooltip : idleLabel}
      variant='ghost'
    />
  );
};
