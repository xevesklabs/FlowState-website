import { useState } from 'react';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Flame,
  PauseCircle,
  PlayCircle,
  Plus,
  Trash2,
} from 'lucide-react';
import { isHabitDoneToday, getHabitStreak } from './useDemoWorkspace.js';

const SCHEDULE_LABELS = {
  daily: 'Daily',
  weekdays: 'Weekdays',
  weekends: 'Weekends',
};

export function HabitsView({ workspace }) {
  const {
    habits,
    addHabit,
    toggleHabitToday,
    toggleHabitAction,
    addHabitAction,
    toggleHabitPaused,
    deleteHabit,
  } = workspace;

  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newSchedule, setNewSchedule] = useState('daily');
  const [expandedId, setExpandedId] = useState(habits[0]?.id || 'habit-1');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [actionDrafts, setActionDrafts] = useState({});

  const handleAddHabit = (e) => {
    e.preventDefault();
    const createdId = addHabit({ title: newHabitTitle, schedule: newSchedule });
    if (createdId) {
      setNewHabitTitle('');
      setExpandedId(createdId);
    }
  };

  const handleAddAction = (habitId, e) => {
    e.preventDefault();
    const draft = actionDrafts[habitId] || '';
    if (addHabitAction(habitId, draft)) {
      setActionDrafts((prev) => ({ ...prev, [habitId]: '' }));
    }
  };

  return (
    <div className="fs-view">
      <div className="fs-page-header">
        <div>
          <h2 className="fs-page-title font-serif">Habits.</h2>
          <p className="fs-page-subtitle">
            Track daily routines, reusable action checklists, and consistency.
          </p>
        </div>
      </div>

      {/* Add Habit bar */}
      <form className="fs-card fs-habit-add" onSubmit={handleAddHabit}>
        <label htmlFor="demo-new-habit" className="sr-only">
          New daily habit
        </label>
        <input
          id="demo-new-habit"
          type="text"
          className="fs-input"
          placeholder="New daily habit..."
          value={newHabitTitle}
          onChange={(e) => setNewHabitTitle(e.target.value)}
        />
        <select
          className="fs-select"
          value={newSchedule}
          onChange={(e) => setNewSchedule(e.target.value)}
          aria-label="Habit schedule"
        >
          <option value="daily">Daily</option>
          <option value="weekdays">Weekdays</option>
          <option value="weekends">Weekends</option>
        </select>
        <button type="submit" className="fs-white-btn" disabled={!newHabitTitle.trim()}>
          <Plus size={13} aria-hidden="true" />
          Add
        </button>
      </form>

      {/* Habit List */}
      <div className="fs-habits-list">
        {habits.length === 0 ? (
          <div className="fs-card fs-empty-compact">
            <span>All habits deleted in demo. Use Reset Demo to restore defaults or add a habit above.</span>
          </div>
        ) : (
          habits.map((habit) => {
            const doneToday = isHabitDoneToday(habit);
            const completedActions = habit.actions.filter((a) => a.completed).length;
            const streak = getHabitStreak(habit);
            const isExpanded = expandedId === habit.id;
            const confirmingDelete = confirmDeleteId === habit.id;

            return (
              <article
                key={habit.id}
                className={`fs-card fs-habit-card ${habit.paused ? 'is-paused' : ''}`}
              >
                <div className="fs-habit-card__row">
                  <button
                    type="button"
                    className={`fs-habit-check-btn ${doneToday ? 'is-done' : ''}`}
                    onClick={() => toggleHabitToday(habit.id)}
                    aria-pressed={doneToday}
                    aria-label={
                      doneToday ? `Mark "${habit.title}" incomplete` : `Complete "${habit.title}"`
                    }
                  >
                    {doneToday ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                  </button>

                  <div className="fs-habit-info">
                    <span className={`fs-habit-name ${doneToday ? 'is-done' : ''}`}>
                      {habit.title}
                    </span>
                    <div className="fs-habit-pills font-mono">
                      <span className="fs-pill">
                        {completedActions}/{Math.max(1, habit.actions.length)} actions
                      </span>
                      <span className="fs-pill">
                        <CalendarDays size={11} aria-hidden="true" />
                        {SCHEDULE_LABELS[habit.schedule] || 'Daily'}
                      </span>
                      {streak > 0 && (
                        <span className="fs-pill">
                          <Flame size={11} aria-hidden="true" />
                          {streak}d streak
                        </span>
                      )}
                      {habit.paused && <span className="fs-pill fs-pill--warn">Paused</span>}
                    </div>
                  </div>

                  {/* 30-day compact dot history */}
                  <div className="fs-habit-dots" aria-hidden="true">
                    {habit.history.slice(-18).map((hit, idx) => (
                      <span key={idx} className={`fs-habit-dot ${hit ? 'is-hit' : ''}`} />
                    ))}
                    <span className={`fs-habit-dot is-today ${doneToday ? 'is-hit' : ''}`} />
                  </div>

                  <div className="fs-habit-card__btns">
                    <button
                      type="button"
                      className="fs-mini-btn"
                      onClick={() => setExpandedId(isExpanded ? null : habit.id)}
                      aria-expanded={isExpanded}
                      aria-label={`${isExpanded ? 'Collapse' : 'Expand'} "${habit.title}" actions`}
                    >
                      {isExpanded ? (
                        <ChevronDown size={13} aria-hidden="true" />
                      ) : (
                        <ChevronRight size={13} aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      className="fs-mini-btn fs-mini-btn--danger"
                      onClick={() => setConfirmDeleteId(confirmingDelete ? null : habit.id)}
                      aria-label={`Delete habit "${habit.title}"`}
                    >
                      <Trash2 size={12} aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>

                {confirmingDelete && (
                  <div className="fs-confirm-bar" role="alertdialog" aria-label={`Confirm deleting ${habit.title}`}>
                    <span>
                      Delete <strong>{habit.title}</strong>? Past check-ins remain in history.
                    </span>
                    <div className="fs-confirm-bar__actions">
                      <button
                        type="button"
                        className="fs-mini-btn"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="fs-mini-btn fs-mini-btn--danger-solid"
                        onClick={() => {
                          deleteHabit(habit.id);
                          setConfirmDeleteId(null);
                        }}
                      >
                        Confirm Delete
                      </button>
                    </div>
                  </div>
                )}

                {isExpanded && (
                  <div className="fs-habit-expanded">
                    <div className="fs-habit-expanded__top">
                      <span className="fs-section-kicker font-mono">
                        DAILY ACTION CHECKLIST (TODAY)
                      </span>
                      <button
                        type="button"
                        className="fs-mini-btn"
                        onClick={() => toggleHabitPaused(habit.id)}
                      >
                        {habit.paused ? (
                          <>
                            <PlayCircle size={12} aria-hidden="true" /> Resume Habit
                          </>
                        ) : (
                          <>
                            <PauseCircle size={12} aria-hidden="true" /> Pause Habit
                          </>
                        )}
                      </button>
                    </div>

                    <div className="fs-action-list">
                      {habit.actions.map((action) => (
                        <div key={action.id} className="fs-action-row">
                          <button
                            type="button"
                            className={`fs-action-toggle font-mono ${
                              action.completed ? 'is-complete' : ''
                            }`}
                            onClick={() => toggleHabitAction(habit.id, action.id)}
                            aria-pressed={action.completed}
                          >
                            <Check size={11} aria-hidden="true" />
                            {action.completed ? 'Complete' : 'Incomplete'}
                          </button>
                          <span className={`fs-action-title ${action.completed ? 'is-complete' : ''}`}>
                            {action.title}
                          </span>
                        </div>
                      ))}
                    </div>

                    <form className="fs-action-add" onSubmit={(e) => handleAddAction(habit.id, e)}>
                      <input
                        type="text"
                        className="fs-input"
                        placeholder="Add reusable action step..."
                        aria-label={`Add action step for ${habit.title}`}
                        value={actionDrafts[habit.id] || ''}
                        onChange={(e) =>
                          setActionDrafts((prev) => ({ ...prev, [habit.id]: e.target.value }))
                        }
                      />
                      <button
                        type="submit"
                        className="fs-mini-btn"
                        disabled={!(actionDrafts[habit.id] || '').trim()}
                      >
                        <Plus size={12} aria-hidden="true" /> Add Action
                      </button>
                    </form>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
