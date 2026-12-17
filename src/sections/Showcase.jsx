import { useState } from 'react';
import { LayoutDashboard, CheckSquare, FileText, Activity, Timer } from 'lucide-react';
import './Showcase.css';

const tabs = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    src: '/screenshots/dashboard.png',
    alt: 'FlowState v1.0.0 Dashboard displaying Urgency Triage, Daily Launchpad, and 30-Day Productivity Score',
    caption: 'Daily Command Center combining urgent task triage, today’s scheduled habits, and 30-day activity.',
  },
  {
    id: 'tasks',
    label: 'Tasks',
    icon: CheckSquare,
    src: '/screenshots/tasks.png',
    alt: 'FlowState v1.0.0 Tasks board with To Do, In Progress, and Done columns and priority filters',
    caption: 'Three-column Kanban workflow with drag-and-drop, keyboard moves, search, and derived overdue triage.',
  },
  {
    id: 'notes',
    label: 'Notes',
    icon: FileText,
    src: '/screenshots/notes.png',
    alt: 'FlowState v1.0.0 Notes workspace with Markdown preview, #workflow tag, and connected Tasks link',
    caption: 'Distraction-free Markdown Write & Preview workspace with #tags, autosave status, and backlinks.',
  },
  {
    id: 'habits',
    label: 'Habits',
    icon: Activity,
    src: '/screenshots/habits.png',
    alt: 'FlowState v1.0.0 Habits view with daily action checklists, streaks, and 30-day habit heatmaps',
    caption: 'Flexible weekday/custom schedules, reusable action checklists, pause/reactivate, and 30-day heatmaps.',
  },
  {
    id: 'focus',
    label: 'Focus',
    icon: Timer,
    src: '/screenshots/focus.png',
    alt: 'FlowState v1.0.0 Focus timer linked to a task with preset durations and manual break tabs',
    caption: 'Drift-resistant Focus & Break sessions with task linking, explicit cancel, and restart recovery.',
  },
];

export default function Showcase() {
  const [active, setActive] = useState('dashboard');
  const activeTab = tabs.find((t) => t.id === active) || tabs[0];

  return (
    <section className="showcase" id="showcase" aria-label="App showcase">
      <div className="container">
        <div className="showcase__header reveal">
          <h2 className="section-heading">
            Built for how deep work<br />
            <span className="showcase__heading-secondary">actually happens.</span>
          </h2>
          <p className="section-subheading">
            Captured directly from FlowState v1.0.0. Clean Starlight surfaces,
            keyboard-first workflows, and zero cloud clutter.
          </p>
        </div>

        <div className="showcase__tabs reveal" role="tablist" aria-label="App screens">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              role="tab"
              aria-selected={active === id}
              aria-controls={`panel-${id}`}
              className={`showcase__tab ${active === id ? 'showcase__tab--active' : ''}`}
              onClick={() => setActive(id)}
            >
              <Icon size={14} strokeWidth={1.5} />
              {label}
            </button>
          ))}
        </div>

        <div className="showcase__frame reveal">
          <div className="showcase__chrome">
            <div className="showcase__chrome-dots" aria-hidden="true">
              <span className="chrome-dot chrome-dot--red" />
              <span className="chrome-dot chrome-dot--yellow" />
              <span className="chrome-dot chrome-dot--green" />
            </div>
            <span className="showcase__chrome-title font-mono">
              FlowState v1.0.0 — {activeTab.label}
            </span>
            <div className="showcase__chrome-spacer" />
          </div>

          <div className="showcase__screens">
            {tabs.map(({ id, src, alt, caption }) => (
              <div
                key={id}
                id={`panel-${id}`}
                role="tabpanel"
                className={`showcase__screen ${active === id ? 'showcase__screen--active' : ''}`}
                aria-hidden={active !== id}
              >
                <img
                  src={src}
                  alt={alt}
                  className="showcase__screenshot"
                  loading="lazy"
                  width="1280"
                  height="800"
                />
                <p className="showcase__caption font-mono">{caption}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
