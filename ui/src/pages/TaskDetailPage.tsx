import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  getTaskById,
  getTaskDependencies,
  getTaskHistory,
  getTasks,
} from '../services/tasks';
import type { Task, TaskDependency, TaskStatusHistory } from '../types';
import StatusBadge from '../components/StatusBadge';
import Dependencies from '../components/Dependencies';
import StatusHistory from '../components/StatusHistory';
import UpdateStatus from '../components/UpdateStatus';

export default function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [task, setTask] = useState<Task | null>(null);
  const [deps, setDeps] = useState<TaskDependency[]>([]);
  const [history, setHistory] = useState<TaskStatusHistory[]>([]);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    if (!id) return;
    Promise.all([
      getTaskById(id),
      getTaskDependencies(id),
      getTaskHistory(id),
      getTasks(),
    ])
      .then(([t, d, h, all]) => {
        setTask(t);
        setDeps(d);
        setHistory(h);
        setAllTasks(all);
      })
      .catch((e: Error) => setError(e.message));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (error) return <PageWrap><p style={{ color: '#dc2626' }}>{error}</p></PageWrap>;
  if (!task)  return <PageWrap><p style={{ color: '#9ca3af' }}>Loading…</p></PageWrap>;

  return (
    <PageWrap>
      <button onClick={() => navigate('/')} style={backBtn}>← Back to Dashboard</button>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '0.75rem 0 1.5rem' }}>
        <h1 style={{ margin: 0, fontSize: 22, flexGrow: 1 }}>{task.title}</h1>
        <StatusBadge status={task.status} />
      </div>

      <Section title="Details">
        <dl style={dl}>
          <dt>Priority</dt>    <dd>{task.priority}</dd>
          <dt>Assignee</dt>    <dd>{task.assignedUserId ?? '—'}</dd>
          <dt>Due Date</dt>    <dd>{task.estimatedCompletionDate}</dd>
          <dt>Created</dt>     <dd>{new Date(task.createdAt).toLocaleDateString()}</dd>
          {task.description && <><dt>Description</dt><dd>{task.description}</dd></>}
        </dl>
      </Section>

      <Section title="Update Status (UC-004)">
        <UpdateStatus task={task} onUpdated={load} />
      </Section>

      <Section title="Dependencies (UC-003)">
        <Dependencies dependencies={deps} allTasks={allTasks} />
      </Section>

      <Section title="Status History (UC-004)">
        <StatusHistory history={history} />
      </Section>
    </PageWrap>
  );
}

function PageWrap({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontFamily: 'sans-serif', padding: '1.5rem', maxWidth: 740, margin: '0 auto' }}>
      {children}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '2rem' }}>
      <h2 style={{ fontSize: 16, fontWeight: 700, color: '#374151', borderBottom: '1px solid #e5e7eb', paddingBottom: 6, marginBottom: 12 }}>
        {title}
      </h2>
      {children}
    </div>
  );
}

const dl: React.CSSProperties = {
  display: 'grid', gridTemplateColumns: '120px 1fr', rowGap: 6, columnGap: 12,
  fontSize: 14, margin: 0,
};
const backBtn: React.CSSProperties = {
  background: 'none', border: 'none', cursor: 'pointer',
  color: '#6366f1', fontSize: 14, padding: 0, fontWeight: 600,
};
