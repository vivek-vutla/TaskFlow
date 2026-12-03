import { useEffect, useState } from 'react';
import { Bell, CalendarDays, CheckCircle2, Clock3, Edit3, MessageCircle, Send, Trash2, UserRound, X } from 'lucide-react';
import { taskApi } from '../api.js';

function initials(name = 'User') { return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase(); }
function formatDate(value, withTime = false) {
  if (!value) return 'Not set';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', ...(withTime ? { hour: 'numeric', minute: '2-digit' } : {}) }).format(new Date(value.includes('T') ? value : `${value}T00:00:00`));
}

export default function TaskDetailsModal({ task, currentUser, onClose, onEdit, onStatusChange, onCommentCountChange }) {
  const [comments, setComments] = useState([]);
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    taskApi.comments(task.id).then(setComments).catch((requestError) => setError(requestError.message)).finally(() => setLoading(false));
  }, [task.id]);

  async function submitComment(event) {
    event.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    setError('');
    try {
      const created = await taskApi.addComment(task.id, body.trim());
      setComments((current) => [...current, created]);
      setBody('');
      onCommentCountChange(task.id, 1);
    } catch (requestError) { setError(requestError.message); }
    finally { setSending(false); }
  }

  async function removeComment(comment) {
    try {
      await taskApi.removeComment(task.id, comment.id);
      setComments((current) => current.filter((item) => item.id !== comment.id));
      onCommentCountChange(task.id, -1);
    } catch (requestError) { setError(requestError.message); }
  }

  const isOwner = Number(task.owner_id) === Number(currentUser.id);
  return (
    <div className="modal-shell details-shell" role="dialog" aria-modal="true" aria-labelledby="details-title" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="task-details-modal">
        <header className="details-header">
          <div><span className={`category-badge category-${task.category.toLowerCase().replace(/\s+/g, '-')}`}>{task.category}</span><h2 id="details-title">{task.title}</h2></div>
          <div>{isOwner && <button className="details-edit" type="button" onClick={() => onEdit(task)}><Edit3 size={16} /> Edit</button>}<button className="icon-button" type="button" onClick={onClose} aria-label="Close details"><X size={22} /></button></div>
        </header>

        <div className="details-body">
          <section className="details-main">
            <div className="details-description"><h3>Description</h3><p>{task.description || 'No description has been added.'}</p></div>
            <div className="details-meta-grid">
              <div><CalendarDays size={18} /><span>Deadline<strong>{formatDate(task.deadline)}</strong></span></div>
              <div><Bell size={18} /><span>Reminder<strong>{formatDate(task.reminder_at, true)}</strong></span></div>
              <div><UserRound size={18} /><span>Assigned to<strong>{task.assignee_name || 'Unassigned'}</strong></span></div>
              <div><Clock3 size={18} /><span>Priority<strong className={`priority priority-${task.priority}`}><i />{task.priority}</strong></span></div>
            </div>
            <div className="details-status-row">
              <span>Task status</span>
              {['pending', 'in_progress', 'completed'].map((status) => <button className={task.status === status ? 'active' : ''} type="button" key={status} onClick={() => onStatusChange(task, status)}>{status === 'completed' && <CheckCircle2 size={15} />}{status === 'pending' ? 'To do' : status === 'in_progress' ? 'In progress' : 'Completed'}</button>)}
            </div>
          </section>

          <aside className="comments-panel">
            <div className="comments-heading"><MessageCircle size={19} /><div><h3>Discussion</h3><span>{comments.length} comment{comments.length === 1 ? '' : 's'}</span></div></div>
            <div className="comments-list">
              {loading && <p className="comments-muted">Loading comments…</p>}
              {!loading && !comments.length && <div className="no-comments"><MessageCircle size={23} /><strong>Start the conversation</strong><p>Share an update or ask a question.</p></div>}
              {comments.map((comment) => (
                <article className="comment" key={comment.id}>
                  <span className="comment-avatar" style={{ background: comment.avatar_color }}>{initials(comment.user_name)}</span>
                  <div><header><strong>{comment.user_name}</strong><time>{formatDate(comment.created_at, true)}</time>{Number(comment.user_id) === Number(currentUser.id) && <button type="button" onClick={() => removeComment(comment)} aria-label="Delete comment"><Trash2 size={14} /></button>}</header><p>{comment.body}</p></div>
                </article>
              ))}
            </div>
            {error && <p className="comments-error">{error}</p>}
            <form className="comment-form" onSubmit={submitComment}><textarea value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write a comment…" rows="2" maxLength="1000" /><button type="submit" disabled={sending || !body.trim()} aria-label="Send comment"><Send size={18} /></button></form>
          </aside>
        </div>
      </div>
    </div>
  );
}
