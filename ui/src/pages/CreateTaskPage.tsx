import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createTask } from '../services/tasks';
import { getUsers } from '../services/users';
import type { TaskPriority, User } from '../types';

interface FormState {
  title: string;
  description: string;
  priority: TaskPriority;
  assignedUserId: string;
  estimatedCompletionDate: string;
}

const EMPTY: FormState = {
  title: '',
  description: '',
  priority: 'MEDIUM',
  assignedUserId: '',
  estimatedCompletionDate: '',
};

export default function CreateTaskPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [users, setUsers] = useState<User[]>([]);
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getUsers().catch(() => null).then(u => u && setUsers(u));
  }, []);

  function validate(): boolean {
    const e: Partial<FormState> = {};
    if (!form.title.trim()) e.title = 'Task title is required.';
    if (!form.estimatedCompletionDate) {
      e.estimatedCompletionDate = 'Due date is required.';
    } else if (new Date(form.estimatedCompletionDate) < new Date(new Date().toDateString())) {
      e.estimatedCompletionDate = 'Estimated completion date cannot be in the past.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function set(field: keyof FormState) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setForm(f => ({ ...f, [field]: e.target.value }));
      setErrors(ev => ({ ...ev, [field]: undefined }));
    };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setApiError(null);
    try {
      const task = await createTask({
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        priority: form.priority,
        assignedUserId: form.assignedUserId || undefined,
        estimatedCompletionDate: form.estimatedCompletionDate,
      });
      navigate(`/tasks/${task.id}`);
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '1.5rem', maxWidth: 560, margin: '0 auto' }}>
      <button onClick={() => navigate('/')} style={backBtn}>← Back to Dashboard</button>
      <h1 style={{ fontSize: 22, margin: '0.75rem 0 1.5rem' }}>Create Task</h1>

      {apiError && <p style={{ color: '#dc2626', background: '#fee2e2', padding: '10px 14px', borderRadius: 6, marginBottom: 16 }}>{apiError}</p>}

      <form onSubmit={handleSubmit} noValidate>
        <Field label="Title *" error={errors.title}>
          <input style={inputStyle} value={form.title} onChange={set('title')} placeholder="e.g. Implement login page" />
        </Field>

        <Field label="Description" error={undefined}>
          <textarea style={{ ...inputStyle, height: 80, resize: 'vertical' }} value={form.description} onChange={set('description')} placeholder="Optional details…" />
        </Field>

        <Field label="Priority" error={undefined}>
          <select style={inputStyle} value={form.priority} onChange={set('priority')}>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </Field>

        <Field label="Assigned To" error={undefined}>
          <select style={inputStyle} value={form.assignedUserId} onChange={set('assignedUserId')}>
            <option value="">— Unassigned —</option>
            {users.map(u => (
              <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.role})</option>
            ))}
          </select>
        </Field>

        <Field label="Due Date *" error={errors.estimatedCompletionDate}>
          <input style={inputStyle} type="date" value={form.estimatedCompletionDate} onChange={set('estimatedCompletionDate')} />
        </Field>

        <button type="submit" disabled={submitting} style={submitBtn}>
          {submitting ? 'Creating…' : 'Create Task'}
        </button>
      </form>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <label style={{ display: 'block', fontWeight: 600, fontSize: 13, marginBottom: 4, color: '#374151' }}>{label}</label>
      {children}
      {error && <p style={{ margin: '4px 0 0', fontSize: 12, color: '#dc2626' }}>{error}</p>}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '8px 10px', border: '1px solid #d1d5db',
  borderRadius: 6, fontSize: 14, boxSizing: 'border-box',
};

const backBtn: React.CSSProperties = {
  background: 'none', border: 'none', cursor: 'pointer', color: '#6366f1',
  fontSize: 14, padding: 0, fontWeight: 600,
};

const submitBtn: React.CSSProperties = {
  marginTop: 8, padding: '10px 24px', background: '#6366f1', color: '#fff',
  border: 'none', borderRadius: 6, fontSize: 15, fontWeight: 600,
  cursor: 'pointer', width: '100%',
};
