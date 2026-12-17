import { useState } from 'react';
import { LayoutDashboard, CheckSquare, FileText, Activity, Timer } from 'lucide-react';
import { FlowStateWindow } from '../components/showcase/FlowStateWindow.jsx';
import { websiteAnalytics } from '../lib/analytics.js';
import './Showcase.css';

const tabs = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    caption: 'Daily Command Center: check off today’s habits, inspect the 30-day activity score, or jump straight into Focus.',
  },
  {
    id: 'tasks',
    label: 'Tasks',
    icon: CheckSquare,
    caption: 'Three-column Kanban workflow: add tasks, move cards across columns, toggle derived Overdue triage, or search.',
  },
  {
    id: 'notes',
    label: 'Notes',
    icon: FileText,
    caption: 'Local knowledge workspace: switch between Markdown Write & Preview, add #tags, pin notes, and jump to linked tasks.',
  },
  {
    id: 'habits',
    label: 'Habits',
    icon: Activity,
    caption: 'Routines & checklists: toggle individual Daily Action Checklist steps, watch streaks & 30-day dots update, or add habits.',
  },
  {
    id: 'focus',
    label: 'Focus',
    icon: Timer,
    caption: 'Drift-resistant Focus timer: switch modes, adjust duration presets or custom minutes, link a task, and start or pause live.',
  },
];

export default function Showcase() {
  const [active, setActive] = useState('dashboard');
  const activeTab = tabs.find((t) => t.id === active) || tabs[0];

  const selectTab = (nextId) => {
    setActive(nextId);
    websiteAnalytics.trackShowcaseTab(nextId);
  };

  const handleTabKeyDown = (e, idx) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = tabs[(idx + 1) % tabs.length];
      selectTab(next.id);
      document.getElementById(`tab-${next.id}`)?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
      selectTab(prev.id);
      document.getElementById(`tab-${prev.id}`)?.focus();
    }
  };

  return (
    <section className="showcase" id="showcase" aria-label="Interactive app showcase">
      <div className="container">
        <div className="showcase__header reveal">
          <h2 className="section-heading">
            Built for how deep work<br />
            <span className="showcase__heading-secondary">actually happens.</span>
          </h2>
          <p className="section-subheading">
            Try FlowState v1.0.0 directly below. Every screen shares live local demo state —
            complete a habit or task, start a timer, or edit Markdown right in the browser.
          </p>
        </div>

        <div className="showcase__tabs reveal" role="tablist" aria-label="App screens">
          {tabs.map(({ id, label, icon: Icon }, idx) => (
            <button
              key={id}
              id={`tab-${id}`}
              type="button"
              role="tab"
              aria-selected={active === id}
              aria-controls={`panel-${active}`}
              className={`showcase__tab ${active === id ? 'showcase__tab--active' : ''}`}
              onClick={() => selectTab(id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
            >
              <Icon size={14} strokeWidth={1.5} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        <div className="showcase__frame reveal">
          <div
            id={`panel-${active}`}
            role="tabpanel"
            aria-labelledby={`tab-${active}`}
            className="showcase__panel"
          >
            <FlowStateWindow
              activeScreen={active}
              onScreenChange={setActive}
              variant="showcase"
            />
            <p className="showcase__caption font-mono">{activeTab.caption}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
