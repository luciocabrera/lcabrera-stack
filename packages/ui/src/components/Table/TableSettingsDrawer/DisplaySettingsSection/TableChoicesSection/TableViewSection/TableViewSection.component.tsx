import { useId } from 'react';

import { SidePanelSectionHeader } from '#ui/components/SidePanel';
import { useTableWidthRem } from '#ui/components/Table/hooks/useTableWidthRem.hook';
import { TABLE_PHONE_WIDTH_REM } from '#ui/components/Table/Table.constants';
import { TableViewOptions } from '#ui/components/Table/TableSettingsMenu/TableViewOptions/TableViewOptions.component';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableViewSectionProps } from './TableViewSection.types';

import { useSetTableChoices } from '../../../TableDrawerContext/actions';
import { useGetDraftView } from '../../../TableDrawerContext/selectors';

export const TableViewSection = ({ isBusy }: TableViewSectionProps) => {
  const headingId = useId();
  const { table } = useTranslations();
  const view = useGetDraftView();
  const setChoices = useSetTableChoices();
  const widthRem = useTableWidthRem();

  if (widthRem < TABLE_PHONE_WIDTH_REM) return;

  return (
    <>
      <SidePanelSectionHeader id={headingId} title={table.viewMode} />
      <TableViewOptions
        headingId={headingId}
        isDisabled={isBusy}
        onChange={(picked) => {
          setChoices({ view: picked });
        }}
        view={view}
      />
    </>
  );
};
