import { CalendarDays, Check, ChevronRight, Clock3, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';

const statusNext = {
  pending: { label: 'Start task', value: 'in_progress' },
  in_progress: { label: 'Complete', value: 'completed' },
  completed: { label: 'Reopen', value: 'pending' },
};

function formatDate(value) {
  if (!value) return 'No deadline';
  const date = new Date(`${value}T00:00:00`);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
}

function isOverdue(task) {
  if (!task.deadline || task.status === 'completed') return false;
  return new Date(`${task.deadline}T23:59:59`) < new Date();
}

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const next = statusNext[task.status];
  return (
    <article className={`task-card ${task.status === 'completed' ? 'is-complete' : ''}`}>
      <div className="task-card-top">
        <span className={`category-badge category-${task.category.toLowerCase().replace(/\s+/g, '-')}`}>
          {task.category}
        </span>
        <div className="dropdown">
          <button className="icon-button" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label={`Options for ${task.title}`}>
            <MoreHorizontal size={20} />
          </button>
          <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0">
            <li><button className="dropdown-item" type="button" onClick={() => onEdit(task)}><Pencil size={15} /> Edit task</button></li>
            <li><button className="dropdown-item text-danger" type="button" onClick={() => onDelete(task)}><Trash2 size={15} /> Delete task</button></li>
          </ul>
        </div>
      </div>

      <h3>{task.title}</h3>
      <p className="task-description">{task.description || 'No description added yet.'}</p>

      <div className="task-meta">
        <span className={isOverdue(task) ? 'overdue' : ''}>
          {isOverdue(task) ? <Clock3 size={15} /> : <CalendarDays size={15} />}
          {isOverdue(task) ? 'Overdue' : formatDate(task.deadline)}
        </span>
        <span className={`priority priority-${task.priority}`}><i />{task.priority}</span>
      </div>

      <div className="task-card-footer">
        <div className="mini-avatar">{task.category.slice(0, 2).toUpperCase()}</div>
        <button className="status-action" type="button" onClick={() => onStatusChange(task, next.value)}>
          {task.status === 'completed' ? <ChevronRight size={16} /> : <Check size={16} />}
          {next.label}
        </button>
      </div>
    </article>
  );
}

