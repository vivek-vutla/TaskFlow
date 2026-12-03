import { CalendarDays, Check, CheckCircle2, Circle, Clock3, Edit3, ListChecks, MessageCircle, Plus, SearchX, Trash2 } from 'lucide-react';

const statusLabels = {
  pending: 'To do',
  in_progress: 'In progress',
  completed: 'Completed',
};

function formatDate(value) {
  if (!value) return 'No deadline';
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined }).format(date);
}

function isOverdue(task) {
  return Boolean(task.deadline && task.status !== 'completed' && new Date(`${task.deadline.slice(0, 10)}T23:59:59`) < new Date());
}

export default function MyTasksPage({
  allTasks,
  tasks,
  loading,
  activeView,
  onViewChange,
  priority,
  onPriorityChange,
  onCreate,
  onEdit,
  onDelete,
  onStatusChange,
  onOpenDetails,
  currentUser,
  hasSearch,
}) {
  const completed = allTasks.filter((task) => task.status === 'completed').length;
  const open = allTasks.length - completed;
  const progress = allTasks.length ? Math.round((completed / allTasks.length) * 100) : 0;

  return (
    <div className="my-tasks-page">
      <section className="page-heading tasks-page-heading">
        <div>
          <span className="eyebrow">Your workspace</span>
          <h1>My tasks</h1>
          <p>Plan, prioritize and finish your work in one focused list.</p>
        </div>
        <button className="btn-primary-custom add-task-button" type="button" onClick={onCreate}><Plus size={19} /> Add new task</button>
      </section>

      <section className="tasks-progress-panel" aria-label="Task completion summary">
        <div className="tasks-progress-copy">
          <span className="progress-spark"><ListChecks size={22} /></span>
          <div>
            <span>Weekly progress</span>
            <h2>{progress}% of your tasks are complete</h2>
            <p>{open ? `${open} task${open === 1 ? '' : 's'} still need your attention.` : 'Everything is wrapped up. Nicely done!'}</p>
          </div>
        </div>
        <div className="progress-summary">
          <div><strong>{allTasks.length}</strong><span>Total</span></div>
          <i />
          <div><strong>{open}</strong><span>Open</span></div>
          <i />
          <div><strong>{completed}</strong><span>Done</span></div>
        </div>
        <div className="tasks-progress-track"><span style={{ width: `${progress}%` }} /></div>
      </section>

      <section className="tasks-list-panel">
        <div className="tasks-list-toolbar">
          <div>
            <h2>All tasks <span>{tasks.length}</span></h2>
            <p>Click a circle to mark a task complete.</p>
          </div>
          <div className="tasks-filter-row">
            <div className="view-tabs" role="tablist" aria-label="Filter task list by status">
              {[['all', 'All'], ['pending', 'To do'], ['in_progress', 'In progress'], ['completed', 'Completed']].map(([value, label]) => (
                <button className={activeView === value ? 'active' : ''} type="button" role="tab" aria-selected={activeView === value} key={value} onClick={() => onViewChange(value)}>{label}</button>
              ))}
            </div>
            <label className="filter-select tasks-priority-filter">
              <span>Priority</span>
              <select value={priority} onChange={(event) => onPriorityChange(event.target.value)} aria-label="Filter tasks by priority">
                <option value="all">All priorities</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
              </select>
            </label>
          </div>
        </div>

        {loading ? (
          <div className="loading-board tasks-loading"><span /><p>Loading your task list…</p></div>
        ) : tasks.length ? (
          <div className="task-list">
            <div className="task-list-header" aria-hidden="true">
              <span>Task</span><span>Status</span><span>Deadline</span><span>Priority</span><span>Actions</span>
            </div>
            {tasks.map((task) => (
              <article className={`task-list-row ${task.status === 'completed' ? 'is-complete' : ''}`} key={task.id}>
                <div className="task-list-main">
                  <button
                    className={`complete-toggle ${task.status === 'completed' ? 'checked' : ''}`}
                    type="button"
                    onClick={() => onStatusChange(task, task.status === 'completed' ? 'pending' : 'completed')}
                    aria-label={task.status === 'completed' ? `Reopen ${task.title}` : `Complete ${task.title}`}
                  >
                    {task.status === 'completed' ? <Check size={17} /> : <Circle size={19} />}
                  </button>
                  <div>
                    <div className="task-list-title-line">
                      <button type="button" onClick={() => onOpenDetails(task)}><h3>{task.title}</h3></button>
                      <span className={`category-badge category-${task.category.toLowerCase().replace(/\s+/g, '-')}`}>{task.category}</span>
                    </div>
                    <p>{task.description || 'No description added yet.'}{task.assignee_name ? ` · Assigned to ${task.assignee_name}` : ''}</p>
                  </div>
                </div>
                <div className="task-list-cell" data-label="Status">
                  <span className={`list-status status-${task.status}`}>
                    {task.status === 'completed' ? <CheckCircle2 size={14} /> : task.status === 'in_progress' ? <Clock3 size={14} /> : <Circle size={14} />}
                    {statusLabels[task.status]}
                  </span>
                </div>
                <div className="task-list-cell" data-label="Deadline">
                  <span className={`list-deadline ${isOverdue(task) ? 'overdue' : ''}`}><CalendarDays size={15} />{isOverdue(task) ? 'Overdue' : formatDate(task.deadline)}</span>
                </div>
                <div className="task-list-cell" data-label="Priority">
                  <span className={`priority priority-${task.priority}`}><i />{task.priority}</span>
                </div>
                <div className="task-row-actions">
                  <button type="button" onClick={() => onOpenDetails(task)} aria-label={`Open discussion for ${task.title}`}><MessageCircle size={17} /><small>{Number(task.comment_count) || 0}</small></button>
                  {Number(task.owner_id) === Number(currentUser.id) && <button type="button" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`}><Edit3 size={17} /></button>}
                  {Number(task.owner_id) === Number(currentUser.id) && <button className="delete" type="button" onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`}><Trash2 size={17} /></button>}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="tasks-empty-state">
            <span><SearchX size={27} /></span>
            <h3>No tasks found</h3>
            <p>{hasSearch || priority !== 'all' || activeView !== 'all' ? 'Try clearing your search or changing the filters.' : 'Create your first task and start making progress.'}</p>
            {!hasSearch && priority === 'all' && activeView === 'all' && <button className="btn-primary-custom" type="button" onClick={onCreate}><Plus size={18} /> Add a task</button>}
          </div>
        )}
      </section>
    </div>
  );
}
