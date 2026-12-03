import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const initialTask = {
  title: '',
  description: '',
  category: 'Design',
  deadline: '',
  priority: 'medium',
  status: 'pending',
  assignee_id: '',
  reminder_at: '',
};

export default function TaskModal({ task, open, onClose, onSave, saving, users = [], currentUser }) {
  const [form, setForm] = useState(initialTask);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setForm(task ? {
        ...initialTask,
        ...task,
        deadline: task.deadline?.slice(0, 10) || '',
        reminder_at: task.reminder_at?.replace(' ', 'T').slice(0, 16) || '',
        assignee_id: task.assignee_id || '',
      } : { ...initialTask, assignee_id: currentUser?.id || '' });
      setError('');
    }
  }, [task, open, currentUser]);

  if (!open) return null;

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    if (!form.title.trim()) {
      setError('Give your task a short, clear title.');
      return;
    }
    await onSave({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      assignee_id: form.assignee_id ? Number(form.assignee_id) : null,
      reminder_at: form.reminder_at || null,
    });
  }

  return (
    <div className="modal-shell" role="dialog" aria-modal="true" aria-labelledby="task-modal-title" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="task-modal">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">{task ? 'Task details' : 'New task'}</span>
            <h2 id="task-modal-title">{task ? 'Update your task' : 'What needs to be done?'}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close"><X size={22} /></button>
        </div>

        <form onSubmit={submit}>
          <div className="form-field">
            <label htmlFor="title">Task title</label>
            <input id="title" name="title" value={form.title} onChange={update} placeholder="e.g. Review launch checklist" maxLength="150" autoFocus />
          </div>

          <div className="form-field">
            <label htmlFor="description">Description</label>
            <textarea id="description" name="description" value={form.description} onChange={update} placeholder="Add a little context for this task" rows="3" />
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="category">Category</label>
              <select id="category" name="category" value={form.category} onChange={update}>
                <option>Design</option><option>Development</option><option>Content</option><option>Planning</option><option>Personal</option><option>General</option>
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="deadline">Deadline</label>
              <input id="deadline" name="deadline" type="date" value={form.deadline || ''} onChange={update} />
            </div>
            <div className="form-field">
              <label htmlFor="priority">Priority</label>
              <select id="priority" name="priority" value={form.priority} onChange={update}>
                <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="status">Status</label>
              <select id="status" name="status" value={form.status} onChange={update}>
                <option value="pending">To do</option><option value="in_progress">In progress</option><option value="completed">Completed</option>
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="assignee_id">Assign to</label>
              <select id="assignee_id" name="assignee_id" value={form.assignee_id} onChange={update}>
                <option value="">Unassigned</option>
                {users.map((user) => <option value={user.id} key={user.id}>{user.name}{user.id === currentUser?.id ? ' (me)' : ''}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="reminder_at">Reminder</label>
              <input id="reminder_at" name="reminder_at" type="datetime-local" value={form.reminder_at || ''} onChange={update} />
            </div>
          </div>

          {error && <p className="form-error">{error}</p>}
          <div className="modal-actions">
            <button className="btn-cancel" type="button" onClick={onClose}>Cancel</button>
            <button className="btn-primary-custom" type="submit" disabled={saving}>{saving ? 'Saving…' : task ? 'Save changes' : 'Create task'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

