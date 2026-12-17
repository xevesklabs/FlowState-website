import {
  LayoutDashboard, CheckSquare, FileText,
  Timer, Activity, Command
} from 'lucide-react';
import './Features.css';

const features = [
  {
    icon: LayoutDashboard,
    label: 'Dashboard',
    title: 'Command center for your day.',
    desc: 'Urgency Triage with live countdowns, a Daily Launchpad for today’s scheduled habits, and a 30-day Productivity Score heatmap.',
    accent: 'primary',
    size: 'wide',
  },
  {
    icon: CheckSquare,
    label: 'Smart Tasks',
    title: 'Kanban that gets out of your way.',
    desc: 'Three-column workflow — To Do, In Progress, Done — with drag-and-drop, keyboard controls, descriptions, and derived overdue triage.',
    accent: 'violet',
    size: 'normal',
  },
  {
    icon: Timer,
    label: 'Focus',
    title: 'Deep work, built to recover.',
    desc: 'Custom 1–240 minute Focus blocks, manual breaks, task linking, session history, and restart timer recovery.',
    accent: 'primary',
    size: 'normal',
  },
  {
    icon: FileText,
    label: 'Notes & Links',
    title: 'A knowledge workspace on disk.',
    desc: 'Markdown Write and Preview editor with #tags, buffered local autosave, and bidirectional links across Tasks, Habits, and Notes.',
    accent: 'cyan',
    size: 'normal',
  },
  {
    icon: Activity,
    label: 'Habits',
    title: 'Build consistency, visually.',
    desc: 'Daily, weekday, weekend, or custom schedules with reusable action checklists, rest-day streak protection, and 30-day heatmaps.',
    accent: 'violet',
    size: 'normal',
  },
  {
    icon: Command,
    label: 'Themes & Breath Bar',
    title: 'Navigate with Ctrl+K.',
    desc: 'Six built-in themes plus custom palettes, interchangeable Sidebar or Topbar layouts, and a subtle overdue-aware Breath Bar.',
    accent: 'primary',
    size: 'normal',
  },
];

export default function Features() {
  return (
    <section className="features" id="features" aria-label="Features">
      <div className="container">
        <div className="features__header reveal">
          <h2 className="section-heading">
            Everything focused work needs.<br />
            <span className="features__heading-secondary">Nothing you don&apos;t.</span>
          </h2>
        </div>

        <div className="features__grid">
          {features.map(({ icon: Icon, label, title, desc, accent, size }, i) => (
            <div
              key={label}
              className={`feature-card feature-card--${accent} feature-card--${size} reveal`}
              style={{ transitionDelay: `${i * 0.05}s` }}
            >
              <div className="feature-card__content">
                <div className={`feature-card__icon-wrap icon-wrap--${accent}`}>
                  <Icon size={20} strokeWidth={1.5} />
                </div>
                <p className="feature-card__label font-mono">{label}</p>
                <h3 className="feature-card__title font-serif">{title}</h3>
                <p className="feature-card__desc">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
