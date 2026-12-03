import { createElement } from 'react';
import { CalendarDays, CheckSquare2, FolderKanban, LayoutDashboard, LogOut, Settings } from 'lucide-react';

const links = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'tasks', label: 'My tasks', icon: CheckSquare2 },
  { id: 'projects', label: 'Projects', icon: FolderKanban, disabled: true },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays, disabled: true },
];

function initials(name = 'User') { return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase(); }

export default function Sidebar({ open, onClose, activePage, onNavigate, user, onLogout }) {
  return (
    <>
      <div className={`sidebar-backdrop ${open ? 'show' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`app-sidebar ${open ? 'open' : ''}`} aria-label="Main navigation">
        <div className="brand">
          <span className="brand-mark"><CheckSquare2 size={22} strokeWidth={2.5} /></span>
          <span>TaskFlow</span>
        </div>

        <nav className="sidebar-nav">
          <p className="nav-caption">Workspace</p>
          {links.map(({ id, label, icon, disabled }) => (
            <button
              className={`sidebar-link ${activePage === id ? 'active' : ''}`}
              type="button"
              key={id}
              onClick={() => { onNavigate(id); onClose(); }}
              disabled={disabled}
              title={disabled ? 'Coming soon' : undefined}
            >
              {createElement(icon, { size: 19 })}
              <span>{label}</span>
              {disabled && <small>Soon</small>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="progress-card">
            <div className="progress-ring"><span>72%</span></div>
            <div>
              <strong>Great progress!</strong>
              <p>Keep your momentum going.</p>
            </div>
          </div>
          <button className="sidebar-link" type="button"><Settings size={19} /> Settings</button>
          <button className="sidebar-link" type="button" onClick={onLogout}><LogOut size={19} /> Log out</button>
          <div className="profile-card">
            <div className="avatar" style={{ background: user?.avatar_color }}>{initials(user?.name)}</div>
            <div><strong>{user?.name}</strong><span>{user?.email}</span></div>
            <button type="button" aria-label="Profile options">•••</button>
          </div>
        </div>
      </aside>
    </>
  );
}

