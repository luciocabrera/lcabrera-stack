import { InfoBox } from '#ui/components/InfoBox';
import { useLabels } from '#ui/hooks/useLabels.hook';

export const GeneralSectionBody = () => {
  const labels = useLabels();
  return <InfoBox>{labels.columnSettings.widthHint}</InfoBox>;
};
