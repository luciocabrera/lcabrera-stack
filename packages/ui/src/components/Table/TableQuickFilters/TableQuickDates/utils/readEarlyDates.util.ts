import { areDatesWhole } from './areDatesWhole.util';
import { toDatesText } from './toDatesText.util';

export const readEarlyDates = (control: HTMLElement) => {
  const inputs = [...control.querySelectorAll('input')];

  if (inputs.some(({ validity }) => validity.badInput)) return;

  const [from = '', to = ''] = inputs.map(({ value }) => value);

  return areDatesWhole({ from, to }) ? toDatesText({ from, to }) : undefined;
};
