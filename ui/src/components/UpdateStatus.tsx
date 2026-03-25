import { useState } from 'react';
import { updateTaskStatus } from '../services/tasks';
import type { Task, TaskStatus } from '../types';

// UC-004 — BR-009: allowed next-state transitions
const TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
  TO_DO:       ['IN_PROGRESS'],
  IN_PROGRESS: ['COMPLETED', 'BLOCKED'],
  BLOCKED:     ['IN_PROGRESS'],
  COMPLETED:   [],
};

interface Props {
  task: Task;
  onUpdated: () => void;
}

export default function UpdateStatus({ task, onUpdated }: Props) {
  const allowed = TRANSITIONS[task.status];
  const [next, setNext] = useState<TaskStatus>(allowed[0] ?? task.status);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (allowed.length === 0) {
    return <p style={{ color: '#6b7280', fontStyle: 'italic' }}>No further status transitions available.</p>;
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      await updateTaskStatus(task.id, { status: next, note: note.trim() || undefined });
      setNote('');
      onUpdated();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Update failed.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap' }}>
      <select value={next} onChange={e => setNext(e.target.value as TaskStatus)} style={sel}>
        {allowed.map(s => <option key={s} value={s}>{LABEL[s]}</option>)}
      </select>
      <input
        placeholder="Note (optional)"
        value={note}
        onChange={e => setNote(e.target.value)}
        style={{ ...sel, flex: 1, minWidth: 160 }}
      />
      <button onClick={handleSave} disabled={saving} style={btn}>
        {saving ? 'Saving…' : 'Save'}
      </button>
      {error && <p style={{ width: '100%', margin: 0, color: '#dc2626', fontSize: 13 }}>{error}</p>}
    </div>
  );
}

const LABEL: Record<TaskStatus, string> = {
  TO_DO: 'To Do', IN_PROGRESS: 'In Progress', COMPLETED: 'Completed', BLOCKED: 'Blocked',
};
const sel: React.CSSProperties = { padding: '7px 10px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 14 };
const btn: React.CSSProperties = { padding: '7px 20px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600, cursor: 'pointer' };
