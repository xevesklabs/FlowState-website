import {
  Activity,
  CheckSquare,
  FileText,
  LayoutDashboard,
  RotateCcw,
  Timer,
} from 'lucide-react';
import { DashboardView } from './DashboardView.jsx';
import { TasksView } from './TasksView.jsx';
import { HabitsView } from './HabitsView.jsx';
import { FocusView, formatMmSs } from './FocusView.jsx';
import { NotesView } from './NotesView.jsx';
import { useDemoWorkspace } from './useDemoWorkspace.js';
import './FlowStateWindow.css';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'DASHBOARD', icon: LayoutDashboard },
  { id: 'tasks', label: 'TASKS', icon: CheckSquare },
  { id: 'habits', label: 'HABITS', icon: Activity },
  { id: 'focus', label: 'FOCUS', icon: Timer },
  { id: 'notes', label: 'NOTES', icon: FileText },
];

const TITLES = {
  dashboard: 'Dashboard',
  tasks: 'Tasks',
  habits: 'Habits',
  focus: 'Focus',
  notes: 'Notes',
};

export function FlowStateWindow({ activeScreen, onScreenChange, variant = 'showcase' }) {
  const workspace = useDemoWorkspace();
  const current = activeScreen || 'dashboard';
  const focusActive = workspace.focus.status === 'running' || workspace.focus.status === 'paused';
  const focusTime = formatMmSs(workspace.focus.remainingSeconds);
  const overdueCount = workspace.derived.overdueTasks.length;

  const renderScreen = () => {
    switch (current) {
      case 'tasks':
        return <TasksView workspace={workspace} />;
      case 'habits':
        return <HabitsView workspace={workspace} />;
      case 'focus':
        return <FocusView workspace={workspace} onNavigate={onScreenChange} />;
      case 'notes':
        return <NotesView workspace={workspace} onNavigate={onScreenChange} />;
      case 'dashboard':
      default:
        return <DashboardView workspace={workspace} onNavigate={onScreenChange} />;
    }
  };

  return (
    <div
      className={`fs-window fs-window--${variant} ${overdueCount > 0 ? 'has-overdue' : ''}`}
      data-screen={current}
    >
      {/* Breath Bar Titlebar */}
      <div className="fs-breathbar">
        <div className="fs-breathbar__left">
          <button
            type="button"
            className="fs-breathbar__logo-btn"
            onClick={() => onScreenChange('dashboard')}
            aria-label="Go to Dashboard"
            title="FlowState v1.0.0"
          >
            <img src="/logo.png" alt="" className="fs-breathbar__logo" width="16" height="16" />
            {overdueCount > 0 && (
              <span className="fs-breathbar__urgency-dot" aria-hidden="true" />
            )}
          </button>
          <span className="fs-breathbar__tag font-mono">
            {TITLES[current] || 'Dashboard'}
          </span>
        </div>

        <button
          type="button"
          className={`fs-breathbar__center font-mono ${focusActive ? 'is-focus' : ''}`}
          onClick={() => onScreenChange('focus')}
          aria-label={
            focusActive
              ? `Focus timer ${focusTime}, open Focus`
              : 'FlowState v1.0.0 interactive demo, open Focus'
          }
        >
          {focusActive ? (
            <>
              <span>{focusTime}</span>
              <span className="fs-breathbar__state">
                {workspace.focus.status === 'running' ? 'FOCUS' : 'PAUSED'}
              </span>
            </>
          ) : (
            <span>FlowState v1.0.0 — Demo</span>
          )}
        </button>

        <div className="fs-breathbar__right">
          <button
            type="button"
            className="fs-reset-btn font-mono"
            onClick={workspace.resetDemo}
            aria-label="Reset interactive demo state"
            title="Reset demo data"
          >
            <RotateCcw size={11} aria-hidden="true" />
            <span>Reset</span>
          </button>
          <div className="fs-win-controls" aria-hidden="true">
            <span className="fs-win-glyph">—</span>
            <span className="fs-win-glyph">□</span>
            <span className="fs-win-glyph">×</span>
          </div>
        </div>
      </div>

      {/* App Shell (Sidebar on desktop, compact nav strip on mobile) */}
      <div className="fs-shell">
        <nav className="fs-sidebar" aria-label="FlowState demo navigation">
          <div className="fs-sidebar__brand font-serif">
            <span className="fs-brand-strong">Flow</span>
            <span className="fs-brand-italic">State.</span>
          </div>

          <div className="fs-sidebar__nav">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = current === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={`fs-nav-btn font-mono ${isActive ? 'is-active' : ''}`}
                  onClick={() => onScreenChange(id)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span className="fs-nav-btn__label">
                    <Icon size={13} strokeWidth={1.6} aria-hidden="true" />
                    <span>{label}</span>
                  </span>
                  {id === 'focus' && focusActive && (
                    <span className="fs-nav-badge">{focusTime}</span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="fs-main-pane" key={workspace.resetEpoch}>
          {renderScreen()}
        </div>
      </div>
    </div>
  );
}
