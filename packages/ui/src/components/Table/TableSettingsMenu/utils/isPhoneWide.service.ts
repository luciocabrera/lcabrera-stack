import { TABLE_PHONE_WIDTH_REM } from '#ui/components/Table/Table.constants';
import { readRootFontSize } from '#ui/components/Table/utils/readRootFontSize.service';

export const isPhoneWide = (container: HTMLElement | null) =>
  container !== null &&
  container.clientWidth < TABLE_PHONE_WIDTH_REM * readRootFontSize();
