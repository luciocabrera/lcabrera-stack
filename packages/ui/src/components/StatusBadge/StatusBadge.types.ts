export type StatusBadgeProps = {
  readonly label: string;
  readonly tone: StatusBadgeTone;
};

type StatusBadgeTone = 'error' | 'info' | 'neutral' | 'success' | 'warning';
