import { Button } from '@lcabrera/ui/components/Button';
import { Title } from '@lcabrera/ui/components/Title';
import { useTheme } from '@lcabrera/ui/hooks/useTheme.hook';
import * as stylex from '@stylexjs/stylex';

import { ActivityListSection } from './ActivityListSection';
import { AvatarSection } from './AvatarSection';
import { ButtonsSection } from './ButtonsSection';
import { CardsSection } from './CardsSection';
import { ColorFieldSection } from './ColorFieldSection';
import { EditableTableSection } from './EditableTableSection';
import { ImagePositionerSection } from './ImagePositionerSection';
import { LanguageSwitch } from './LanguageSwitch';
import { styles } from './ShowcasePage.stylex';
import { SidePanelSection } from './SidePanelSection';
import { TableCardsSection } from './TableCardsSection';
import { TableLinesSection } from './TableLinesSection';

export const ShowcasePage = () => {
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <div {...stylex.props(styles.app)}>
      <div {...stylex.props(styles.container)}>
        <header {...stylex.props(styles.header)}>
          <Title level={1} variant='plain'>
            Design System Showcase
          </Title>
          <LanguageSwitch />
          <Button onClick={toggleTheme} variant='ghost'>
            {isDarkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </Button>
        </header>
        <ButtonsSection />
        <AvatarSection />
        <CardsSection />
        <ColorFieldSection />
        <ImagePositionerSection />
        <SidePanelSection />
        <ActivityListSection />
        <EditableTableSection />
        <TableCardsSection />
        <TableLinesSection />
      </div>
    </div>
  );
};
