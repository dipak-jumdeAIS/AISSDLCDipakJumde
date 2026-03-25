import type { TaskDependency, Task } from '../types';
import StatusBadge from './StatusBadge';

interface Props {
  dependencies: TaskDependency[];
  /** All tasks fetched by the parent so we can resolve titles/statuses. */
  allTasks: Task[];
}

export default function Dependencies({ dependencies, allTasks }: Props) {
  if (dependencies.length === 0) {
    return <p style={{ color: '#9ca3af', fontStyle: 'italic' }}>No dependencies.</p>;
  }

  const taskMap = Object.fromEntries(allTasks.map(t => [t.id, t]));

  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {dependencies.map(dep => {
        const upstream = taskMap[dep.dependsOnTaskId];
        const isBlocking = upstream && upstream.status !== 'COMPLETED';
        return (
          <li
            key={dep.id}
            style={{
              padding: '8px 12px',
              borderRadius: 6,
              border: `1px solid ${isBlocking ? '#fca5a5' : '#d1d5db'}`,
              background: isBlocking ? '#fff7f7' : '#f9fafb',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            {isBlocking && (
              <span style={{ color: '#dc2626', fontWeight: 700, fontSize: 12, whiteSpace: 'nowrap' }}>
                ⚠ Blocked by
              </span>
            )}
            <span style={{ flexGrow: 1, fontSize: 14 }}>
              {upstream ? upstream.title : dep.dependsOnTaskId}
            </span>
            {upstream && <StatusBadge status={upstream.status} />}
          </li>
        );
      })}
    </ul>
  );
}
