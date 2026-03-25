import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTasks } from '../services/tasks';
import type { Task } from '../types';
import SummaryCard from '../components/SummaryCard';
import StatusBadge from '../components/StatusBadge';

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    getTasks()
      .then(setTasks)
      .catch((e: Error) => setError(e.message));
  }, []);

  const counts = {
    total:      tasks.length,
    completed:  tasks.filter(t => t.status === 'COMPLETED').length,
    inProgress: tasks.filter(t => t.status === 'IN_PROGRESS').length,
    blocked:    tasks.filter(t => t.status === 'BLOCKED').length,
    toDo:       tasks.filter(t => t.status === 'TO_DO').length,
  };

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '1.5rem', maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>ITMS Dashboard</h1>
        <button onClick={() => navigate('/tasks/new')} style={btnStyle}>+ Create Task</button>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: '1.75rem' }}>
        <SummaryCard label="Total"       count={counts.total}      accent="#6366f1" />
        <SummaryCard label="Completed"   count={counts.completed}  accent="#16a34a" />
        <SummaryCard label="In Progress" count={counts.inProgress} accent="#2563eb" />
        <SummaryCard label="Blocked"     count={counts.blocked}    accent="#dc2626" />
        <SummaryCard label="To Do"       count={counts.toDo}       accent="#6b7280" />
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ background: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
              {['Task ID', 'Title', 'Priority', 'Status', 'Assigned To', 'Due Date'].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tasks.map(task => (
              <tr
                key={task.id}
                onClick={() => navigate(`/tasks/${task.id}`)}
                style={{ borderBottom: '1px solid #e5e7eb', cursor: 'pointer' }}
                onMouseEnter={e => (e.currentTarget.style.background = '#f5f5ff')}
                onMouseLeave={e => (e.currentTarget.style.background = '')}
              >
                <td style={tdStyle}>{task.id.slice(0, 8)}…</td>
                <td style={tdStyle}>{task.title}</td>
                <td style={tdStyle}>{task.priority}</td>
                <td style={tdStyle}><StatusBadge status={task.status} /></td>
                <td style={tdStyle}>{task.assignedUserId ?? '—'}</td>
                <td style={tdStyle}>{task.estimatedCompletionDate}</td>
              </tr>
            ))}
            {tasks.length === 0 && !error && (
              <tr><td colSpan={6} style={{ padding: '1rem', textAlign: 'center', color: '#9ca3af' }}>No tasks found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 600, color: '#374151' };
const tdStyle: React.CSSProperties = { padding: '10px 12px', color: '#374151' };
const btnStyle: React.CSSProperties = {
  padding: '8px 16px', background: '#6366f1', color: '#fff',
  border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 14,
};
