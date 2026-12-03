import { createElement, useEffect, useMemo, useState } from 'react';
import { Bell, CheckCircle2, ChevronDown, CircleDashed, Clock3, LogOut, Menu, Plus, Search, UserRound, X } from 'lucide-react';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import { authApi, sessionStore, taskApi, userApi } from './api.js';
import AuthPage from './components/AuthPage.jsx';
import MyTasksPage from './components/MyTasksPage.jsx';
import Sidebar from './components/Sidebar.jsx';
import TaskCard from './components/TaskCard.jsx';
import TaskDetailsModal from './components/TaskDetailsModal.jsx';
import TaskModal from './components/TaskModal.jsx';

const columns = [
  { status: 'pending', title: 'To do', icon: CircleDashed, accent: '#f59e0b' },
  { status: 'in_progress', title: 'In progress', icon: Clock3, accent: '#6c5ce7' },
  { status: 'completed', title: 'Completed', icon: CheckCircle2, accent: '#16a085' },
];

function initials(name = 'User') { return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase(); }

export default function App() {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [authLoading, setAuthLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [priority, setPriority] = useState('all');
  const [activeView, setActiveView] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskDetails, setTaskDetails] = useState(null);
  const [saving, setSaving] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [activePage, setActivePage] = useState(() => window.location.hash === '#my-tasks' ? 'tasks' : 'overview');

  useEffect(() => {
    if (!sessionStore.getToken()) {
      setAuthLoading(false);
      setLoading(false);
      return;
    }
    Promise.all([authApi.me(), taskApi.list(), userApi.list()])
      .then(([currentUser, taskData, userData]) => {
        setUser(currentUser);
        setTasks(taskData);
        setUsers(userData);
      })
      .catch(() => sessionStore.clear())
      .finally(() => { setAuthLoading(false); setLoading(false); });
  }, []);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 2800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const syncPageFromHash = () => setActivePage(window.location.hash === '#my-tasks' ? 'tasks' : 'overview');
    window.addEventListener('hashchange', syncPageFromHash);
    return () => window.removeEventListener('hashchange', syncPageFromHash);
  }, []);

  const filteredTasks = useMemo(() => {
    const term = search.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesSearch = !term || `${task.title} ${task.description || ''} ${task.category} ${task.assignee_name || ''}`.toLowerCase().includes(term);
      const matchesPriority = priority === 'all' || task.priority === priority;
      const matchesView = activeView === 'all' || task.status === activeView;
      return matchesSearch && matchesPriority && matchesView;
    });
  }, [tasks, search, priority, activeView]);

  const stats = useMemo(() => ({
    total: tasks.length,
    inProgress: tasks.filter((task) => task.status === 'in_progress').length,
    completed: tasks.filter((task) => task.status === 'completed').length,
    dueSoon: tasks.filter((task) => task.status !== 'completed' && task.deadline).length,
  }), [tasks]);

  const todayLabel = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());
  const firstName = user?.name?.split(' ')[0] || 'there';

  async function handleAuthenticated(currentUser) {
    setUser(currentUser);
    setAuthLoading(false);
    setLoading(true);
    try {
      const [taskData, userData] = await Promise.all([taskApi.list(), userApi.list()]);
      setTasks(taskData);
      setUsers(userData);
    } catch (error) { setNotice(error.message); }
    finally { setLoading(false); }
  }

  function logout() {
    sessionStore.clear();
    setUser(null);
    setTasks([]);
    setUsers([]);
    setTaskDetails(null);
    setModalOpen(false);
  }

  function showCreate() { setEditingTask(null); setModalOpen(true); }
  function showEdit(task) { setTaskDetails(null); setEditingTask(task); setModalOpen(true); }
  function openDetails(task) { setTaskDetails(task); }

  function navigate(page) {
    if (page !== 'overview' && page !== 'tasks') return;
    setActivePage(page);
    window.location.hash = page === 'tasks' ? 'my-tasks' : 'overview';
  }

  async function saveTask(task) {
    setSaving(true);
    try {
      if (editingTask) {
        const updated = await taskApi.update(editingTask.id, task);
        setTasks((current) => current.map((item) => item.id === editingTask.id ? updated : item));
        setNotice('Task updated successfully.');
      } else {
        const created = await taskApi.create(task);
        setTasks((current) => [created, ...current]);
        setNotice('New task added to your board.');
      }
      setModalOpen(false);
    } catch (error) { setNotice(error.message); }
    finally { setSaving(false); }
  }

  async function changeStatus(task, status) {
    if (task.status === status) return;
    const previous = tasks;
    setTasks((current) => current.map((item) => item.id === task.id ? { ...item, status } : item));
    setTaskDetails((current) => current?.id === task.id ? { ...current, status } : current);
    try {
      const updated = await taskApi.updateStatus(task.id, status);
      setTasks((current) => current.map((item) => item.id === task.id ? updated : item));
      setTaskDetails((current) => current?.id === task.id ? updated : current);
      setNotice(status === 'completed' ? 'Nice work — task completed!' : 'Task status updated.');
    } catch (error) {
      setTasks(previous);
      setTaskDetails(task);
      setNotice(error.message);
    }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete “${task.title}”?`)) return;
    try {
      await taskApi.remove(task.id);
      setTasks((current) => current.filter((item) => item.id !== task.id));
      setTaskDetails(null);
      setNotice('Task deleted.');
    } catch (error) { setNotice(error.message); }
  }

  function handleDrop(event, status) {
    event.preventDefault();
    const taskId = event.dataTransfer.getData('text/task-id');
    const task = tasks.find((item) => String(item.id) === taskId);
    if (task && task.status !== status) changeStatus(task, status);
  }

  function changeCommentCount(taskId, amount) {
    setTasks((current) => current.map((task) => task.id === taskId ? { ...task, comment_count: Math.max(0, Number(task.comment_count || 0) + amount) } : task));
  }

  if (authLoading) return <div className="app-loading"><span><CheckCircle2 size={27} /></span><strong>TaskFlow</strong><i /></div>;
  if (!user) return <AuthPage onAuthenticated={handleAuthenticated} />;

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} activePage={activePage} onNavigate={navigate} user={user} onLogout={logout} />

      <main className="main-content">
        <header className="topbar">
          <div className="mobile-brand"><button className="icon-button" type="button" onClick={() => setSidebarOpen(true)} aria-label="Open navigation"><Menu size={23} /></button><strong>TaskFlow</strong></div>
          <label className="global-search"><Search size={19} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={activePage === 'tasks' ? 'Search your tasks and teammates' : 'Search tasks, projects and more'} aria-label="Search tasks" />{search && <button type="button" onClick={() => setSearch('')} aria-label="Clear search"><X size={16} /></button>}</label>
          <div className="topbar-actions">
            <button className="notification-button" type="button" aria-label="Notifications"><Bell size={20} />{tasks.some((task) => task.reminder_at) && <i />}</button>
            <div className="topbar-avatar" style={{ background: user.avatar_color }}>{initials(user.name)}</div>
            <div className="dropdown">
              <button className="profile-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">{firstName} <ChevronDown size={15} /></button>
              <div className="dropdown-menu dropdown-menu-end profile-menu shadow border-0"><div className="profile-menu-user"><UserRound size={18} /><div><strong>{user.name}</strong><span>{user.email}</span></div></div><button className="dropdown-item" type="button" onClick={logout}><LogOut size={16} /> Sign out</button></div>
            </div>
          </div>
        </header>

        <div className="page-content">
          {activePage === 'tasks' ? (
            <MyTasksPage allTasks={tasks} tasks={filteredTasks} loading={loading} activeView={activeView} onViewChange={setActiveView} priority={priority} onPriorityChange={setPriority} onCreate={showCreate} onEdit={showEdit} onDelete={deleteTask} onStatusChange={changeStatus} onOpenDetails={openDetails} currentUser={user} hasSearch={Boolean(search.trim())} />
          ) : (
            <>
              <section className="page-heading"><div><span className="eyebrow">{todayLabel}</span><h1>Good morning, {firstName}</h1><p>Here’s what’s happening with your tasks today.</p></div><button className="btn-primary-custom add-task-button" type="button" onClick={showCreate}><Plus size={19} /> Add new task</button></section>

              <section className="stats-grid" aria-label="Task summary">
                <div className="stat-card"><span className="stat-icon purple"><CheckCircle2 size={21} /></span><div><span>Total tasks</span><strong>{stats.total}</strong></div><small>Owned and assigned</small></div>
                <div className="stat-card"><span className="stat-icon orange"><Clock3 size={21} /></span><div><span>In progress</span><strong>{stats.inProgress}</strong></div><small>Keep it moving</small></div>
                <div className="stat-card"><span className="stat-icon green"><CheckCircle2 size={21} /></span><div><span>Completed</span><strong>{stats.completed}</strong></div><small>This workspace</small></div>
                <div className="stat-card"><span className="stat-icon blue"><CalendarIcon /></span><div><span>Scheduled</span><strong>{stats.dueSoon}</strong></div><small>With deadlines</small></div>
              </section>

              <section className="board-section">
                <div className="board-toolbar"><div><h2>My task board</h2><p>Drag tasks between columns to update their status.</p></div><div className="toolbar-controls"><div className="view-tabs" role="tablist" aria-label="Filter tasks by status">{[['all', 'All'], ['pending', 'To do'], ['in_progress', 'In progress'], ['completed', 'Done']].map(([value, label]) => <button className={activeView === value ? 'active' : ''} type="button" role="tab" aria-selected={activeView === value} key={value} onClick={() => setActiveView(value)}>{label}</button>)}</div><label className="filter-select"><span>Priority</span><select value={priority} onChange={(event) => setPriority(event.target.value)} aria-label="Filter by priority"><option value="all">All priorities</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></label></div></div>

                {loading ? <div className="loading-board"><span /><p>Bringing your tasks together…</p></div> : (
                  <div className="kanban-board">{columns.map(({ status, title, icon, accent }) => {
                    const columnTasks = filteredTasks.filter((task) => task.status === status);
                    return <section className="kanban-column" key={status} style={{ '--accent': accent }} onDragOver={(event) => event.preventDefault()} onDrop={(event) => handleDrop(event, status)}><div className="column-heading"><div>{createElement(icon, { size: 18 })}<h3>{title}</h3><span>{columnTasks.length}</span></div><button className="icon-button" type="button" onClick={showCreate} aria-label={`Add task to ${title}`}><Plus size={18} /></button></div><div className="column-tasks">{columnTasks.map((task) => <TaskCard task={task} key={task.id} onEdit={showEdit} onDelete={deleteTask} onStatusChange={changeStatus} onOpenDetails={openDetails} currentUserId={user.id} />)}{!columnTasks.length && <div className="empty-column"><span><CheckCircle2 size={22} /></span><strong>Drop a task here</strong><p>{search || priority !== 'all' || activeView !== 'all' ? 'Try adjusting your filters.' : 'Or add a new task when you’re ready.'}</p></div>}</div></section>;
                  })}</div>
                )}
              </section>
            </>
          )}
        </div>
      </main>

      <TaskModal task={editingTask} open={modalOpen} onClose={() => setModalOpen(false)} onSave={saveTask} saving={saving} users={users} currentUser={user} />
      {taskDetails && <TaskDetailsModal task={taskDetails} currentUser={user} onClose={() => setTaskDetails(null)} onEdit={showEdit} onStatusChange={changeStatus} onCommentCountChange={changeCommentCount} />}
      {notice && <div className="toast-notice" role="status"><CheckCircle2 size={18} />{notice}</div>}
    </div>
  );
}

function CalendarIcon() {
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" /></svg>;
}
