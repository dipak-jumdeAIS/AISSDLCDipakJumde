import type { TaskStatusHistory as HistoryEntry } from '../types';

interface Props {
  history: HistoryEntry[];
}

const STATUS_LABEL: Record<string, string> = {
  TO_DO: 'To Do', IN_PROGRESS: 'In Progress', COMPLETED: 'Completed', BLOCKED: 'Blocked',
};

export default function StatusHistory({ history }: Props) {
  if (history.length === 0) {
    return <p style={{ color: '#9ca3af', fontStyle: 'italic' }}>No status changes recorded yet.</p>;
  }

  return (
    <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 0 }}>
      {[...history].reverse().map((entry, i) => (
        <li key={entry.id} style={{ display: 'flex', gap: 12, paddingBottom: 16, position: 'relative' }}>
          {/* timeline line */}
          {i < history.length - 1 && (
            <div style={{ position: 'absolute', left: 9, top: 20, width: 2, bottom: 0, background: '#e5e7eb' }} />
          )}
          <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#6366f1', flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: 14 }}>
            <div style={{ fontWeight: 600 }}>
              {STATUS_LABEL[entry.previousStatus] ?? entry.previousStatus}
              {' → '}
              {STATUS_LABEL[entry.newStatus] ?? entry.newStatus}
            </div>
            <div style={{ color: '#6b7280', fontSize: 12, marginTop: 2 }}>
              {new Date(entry.changedAt).toLocaleString()} · by {entry.changedBy.slice(0, 8)}…
            </div>
            {entry.note && <div style={{ marginTop: 4, color: '#374151' }}>{entry.note}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
