import type { TaskStatus } from '../types';

interface Props {
  status: TaskStatus;
}

const CONFIG: Record<TaskStatus, { label: string; color: string; bg: string }> = {
  COMPLETED:   { label: 'Completed',   color: '#166534', bg: '#dcfce7' },
  IN_PROGRESS: { label: 'In Progress', color: '#1e40af', bg: '#dbeafe' },
  BLOCKED:     { label: 'Blocked',     color: '#991b1b', bg: '#fee2e2' },
  TO_DO:       { label: 'To Do',       color: '#374151', bg: '#f3f4f6' },
};

export default function StatusBadge({ status }: Props) {
  const { label, color, bg } = CONFIG[status] ?? CONFIG.TO_DO;
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '2px 10px',
        borderRadius: 12,
        fontSize: 12,
        fontWeight: 600,
        color,
        background: bg,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  );
}
