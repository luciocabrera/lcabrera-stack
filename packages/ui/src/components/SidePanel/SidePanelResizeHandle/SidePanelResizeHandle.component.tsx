import * as stylex from '@stylexjs/stylex';
import { useRef } from 'react';

import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { SidePanelResizeHandleProps } from './SidePanelResizeHandle.types';

import { useSidePanelHostWidth } from '../hooks/useSidePanelHostWidth.hook';
import { useSidePanelResize } from '../hooks/useSidePanelResize.hook';
import { SIDE_PANEL_MIN_WIDTH } from '../SidePanel.constants';
import { styles } from './SidePanelResizeHandle.stylex';

export const SidePanelResizeHandle = ({
  label,
  onWidthChange,
  onWidthCommit,
  onWidthReset,
  position,
  width,
}: SidePanelResizeHandleProps) => {
  const translations = useTranslations();
  const handleRef = useRef<HTMLButtonElement>(null);
  const hostWidth = useSidePanelHostWidth({ ref: handleRef });
  const currentWidth =
    hostWidth > 0 ? hostWidth : (width ?? SIDE_PANEL_MIN_WIDTH);

  const { bounds, isResizing, onDoubleClick, onKeyDown, onMouseDown } =
    useSidePanelResize({
      onWidthChange,
      ...(onWidthCommit !== undefined && { onWidthCommit }),
      ...(onWidthReset !== undefined && { onWidthReset }),
      position,
      width: currentWidth,
    });

  return (
    <button
      aria-label={label ?? translations.sidePanel.resize}
      aria-orientation='vertical'
      aria-valuemax={Math.round(bounds.maxWidth)}
      aria-valuemin={bounds.minWidth}
      aria-valuenow={Math.round(currentWidth)}
      aria-valuetext={translations.common.pixels(Math.round(currentWidth))}
      data-testid='side-panel-resize-handle'
      onDoubleClick={onDoubleClick}
      onKeyDown={onKeyDown}
      onMouseDown={onMouseDown}
      ref={handleRef}
      role='separator'
      type='button'
      {...stylex.props(
        styles.handle,
        styles[position],
        isResizing && styles.handleActive,
      )}
    />
  );
};
