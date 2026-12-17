import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Play,
  Activity,
} from 'lucide-react';
import { DEMO_BASE_ACTIVITY_DAYS } from './demoData.js';
import { isHabitDoneToday, getHabitStreak } from './useDemoWorkspace.js';

export function DashboardView({ workspace, onNavigate }) {
  const {
    tasks,
    focus,
    derived,
    toggleHabitToday,
    toggleTaskComplete,
    startOrResumeFocus,
  } = workspace;

  const [selectedDayIndex, setSelectedDayIndex] = useState(29);

  const urgentList = [...derived.activeTasks]
    .sort((a, b) => Number(b.overdue) - Number(a.overdue))
    .slice(0, 3);
  const activeHabits = derived.activeHabits;
  const completedCount = derived.completedHabitsTodayCount;
  const completionPct =
    activeHabits.length > 0 ? Math.round((completedCount / activeHabits.length) * 100) : 0;

  const completedTasksCount = tasks.filter((t) => t.status === 'completed').length;
  const todayScorePoints =
    derived.habitCheckInsToday + focus.completedSessions * 2 + completedTasksCount;
  const todayLevel =
    todayScorePoints >= 6 ? 3 : todayScorePoints >= 3 ? 2 : todayScorePoints >= 1 ? 1 : 0;

  const heatmapDays = [...DEMO_BASE_ACTIVITY_DAYS, todayLevel].map((level, idx) => ({
    idx,
    level,
    label:
      idx === 29
        ? `Today: ${derived.habitCheckInsToday} habit check-in${derived.habitCheckInsToday === 1 ? '' : 's'}, ${focus.completedSessions} focus session${focus.completedSessions === 1 ? '' : 's'}`
        : `${29 - idx}d ago: Activity level ${level}`,
  }));

  const activeDay = heatmapDays[selectedDayIndex] || heatmapDays[29];

  const handleStartDeepWork = () => {
    startOrResumeFocus();
    onNavigate('focus');
  };

  return (
    <div className="fs-view">
      <div className="fs-page-header">
        <div>
          <h2 className="fs-page-title font-serif">Dashboard.</h2>
          <p className="fs-page-subtitle">Your unified productivity overview.</p>
        </div>
      </div>

      <div className="fs-dash-grid">
        {/* Urgency Triage */}
        <section className="fs-card" aria-label="Urgency Triage">
          <div className="fs-card__header">
            <div className="fs-card__heading">
              <AlertCircle size={15} aria-hidden="true" />
              <h3>Urgency Triage</h3>
              {derived.overdueTasks.length > 0 ? (
                <span className="fs-pill fs-pill--overdue">
                  {derived.overdueTasks.length} overdue
                </span>
              ) : derived.activeTasks.length > 0 ? (
                <span className="fs-pill">{derived.activeTasks.length} active</span>
              ) : null}
            </div>
            <button
              type="button"
              className="fs-link-btn"
              onClick={() => onNavigate('tasks')}
            >
              View all <ArrowRight size={12} aria-hidden="true" />
            </button>
          </div>

          <div className="fs-triage-list">
            {urgentList.length === 0 ? (
              <div className="fs-empty-compact">
                <span>All tasks completed.</span>
                <button
                  type="button"
                  className="fs-mini-btn"
                  onClick={() => onNavigate('tasks')}
                >
                  Open Tasks
                </button>
              </div>
            ) : (
              urgentList.map((task) => {
                const statusLabel = task.status === 'in_progress' ? 'In Progress' : 'To Do';
                return (
                  <div key={task.id} className="fs-triage-row">
                    <button
                      type="button"
                      className="fs-triage-check"
                      onClick={() => toggleTaskComplete(task.id)}
                      aria-label={`Mark "${task.title}" complete`}
                      title="Mark task complete"
                    >
                      <Circle size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="fs-triage-main"
                      onClick={() => onNavigate('tasks')}
                    >
                      <span className="fs-triage-title">{task.title}</span>
                      <span className="fs-triage-meta font-mono">
                        {task.dueMeta} · {statusLabel}
                      </span>
                    </button>
                    <span
                      className={`fs-deadline-tag font-mono ${
                        task.overdue ? 'fs-deadline-tag--overdue' : ''
                      }`}
                    >
                      {task.deadlineLabel}
                    </span>
                    <span className="fs-priority-tag">
                      <span
                        className={`fs-priority-dot fs-priority-dot--${task.priority.toLowerCase()}`}
                        aria-hidden="true"
                      />
                      {task.priority}
                    </span>
                    <ChevronRight size={13} className="fs-chevron" aria-hidden="true" />
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Daily Launchpad */}
        <section className="fs-card" aria-label="Daily Launchpad">
          <div className="fs-card__header">
            <div className="fs-card__heading">
              <Clock size={15} aria-hidden="true" />
              <h3>Daily Launchpad</h3>
              <span className="fs-pill font-mono">
                {completedCount}/{activeHabits.length} done
              </span>
            </div>
            <button
              type="button"
              className="fs-link-btn"
              onClick={() => onNavigate('habits')}
            >
              Habits <ArrowRight size={12} aria-hidden="true" />
            </button>
          </div>

          <div className="fs-progress-row">
            <span className="fs-progress-label">Today&apos;s completion</span>
            <span className="fs-progress-pct font-mono">{completionPct}%</span>
          </div>
          <div className="fs-progress-track" aria-hidden="true">
            <div className="fs-progress-fill" style={{ width: `${completionPct}%` }} />
          </div>

          <div className="fs-launchpad-list">
            {activeHabits.length === 0 ? (
              <div className="fs-empty-compact">
                <span>No active habits scheduled today.</span>
                <button
                  type="button"
                  className="fs-mini-btn"
                  onClick={() => onNavigate('habits')}
                >
                  Manage Habits
                </button>
              </div>
            ) : (
              activeHabits.map((habit) => {
                const done = isHabitDoneToday(habit);
                const doneActions = habit.actions.filter((a) => a.completed).length;
                const streak = getHabitStreak(habit);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    className={`fs-launchpad-row ${done ? 'is-done' : ''}`}
                    onClick={() => toggleHabitToday(habit.id)}
                    aria-pressed={done}
                  >
                    <span className="fs-habit-icon" aria-hidden="true">
                      {done ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                    </span>
                    <span className="fs-habit-title">{habit.title}</span>
                    <span className="fs-habit-streak font-mono">{streak}d streak</span>
                    <span className="fs-habit-count font-mono">
                      {doneActions}/{Math.max(1, habit.actions.length)}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <div className="fs-launchpad-footer">
            <span className="fs-launchpad-prompt">Ready for a distraction-free block?</span>
            <button
              type="button"
              className="fs-white-btn"
              onClick={handleStartDeepWork}
            >
              <Play size={12} fill="currentColor" aria-hidden="true" />
              Start Deep Work
            </button>
          </div>
        </section>
      </div>

      {/* 30-Day Productivity Score */}
      <section className="fs-card fs-heatmap-card" aria-label="30-Day Productivity Score">
        <div className="fs-card__header fs-card__header--wrap">
          <div className="fs-card__heading">
            <Activity size={15} aria-hidden="true" />
            <h3>30-Day Productivity Score</h3>
            <span className="fs-muted-tag font-mono">Last 30 days</span>
          </div>
          <div className="fs-heatmap-stats">
            <span className="fs-pill font-mono">
              {focus.completedSessions} focus session{focus.completedSessions === 1 ? '' : 's'}
            </span>
            <span className="fs-pill font-mono">
              {derived.habitCheckInsToday} habit check-in{derived.habitCheckInsToday === 1 ? '' : 's'}
            </span>
            <span className="fs-legend font-mono" aria-hidden="true">
              Less
              <span className="fs-heat-box lvl-0" />
              <span className="fs-heat-box lvl-1" />
              <span className="fs-heat-box lvl-2" />
              <span className="fs-heat-box lvl-3" />
              More
            </span>
          </div>
        </div>

        <div className="fs-heatmap-grid" role="group" aria-label="30-day activity squares">
          {heatmapDays.map((day) => (
            <button
              key={day.idx}
              type="button"
              className={`fs-heat-cell lvl-${day.level} ${
                day.idx === 29 ? 'is-today' : ''
              } ${selectedDayIndex === day.idx ? 'is-selected' : ''}`}
              aria-label={day.label}
              title={day.label}
              onMouseEnter={() => setSelectedDayIndex(day.idx)}
              onFocus={() => setSelectedDayIndex(day.idx)}
              onClick={() => setSelectedDayIndex(day.idx)}
            />
          ))}
        </div>

        <p className="fs-heatmap-readout font-mono" aria-live="polite">
          {activeDay.label}
        </p>
      </section>
    </div>
  );
}
