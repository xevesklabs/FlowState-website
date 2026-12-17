import { useState } from 'react';
import {
  ArrowUpRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { FOCUS_MODES } from './demoData.js';

export function formatMmSs(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const PRESET_MINUTES = [15, 25, 45, 60, 90];

export function FocusView({ workspace, onNavigate }) {
  const {
    focus,
    focusDurationMinutes,
    derived,
    setFocusMode,
    setFocusDurationMinutes: updateFocusMinutes,
    startOrResumeFocus,
    pauseFocus,
    cancelOrResetFocus,
    toggleFocusChime,
    setFocusLinkedTask,
  } = workspace;

  const [customMinutes, setCustomMinutes] = useState(
    String(focusDurationMinutes || 25)
  );

  const activeMode = FOCUS_MODES[focus.mode] || FOCUS_MODES.focus;
  const elapsedSeconds = Math.max(0, focus.plannedSeconds - focus.remainingSeconds);
  const progressPct =
    focus.plannedSeconds > 0
      ? Math.min(100, Math.round((elapsedSeconds / focus.plannedSeconds) * 100))
      : 0;

  const linkedTask = derived.activeTasks.find((t) => t.id === focus.linkedTaskId) || null;

  const statusText =
    focus.status === 'running'
      ? `${activeMode.shortLabel} SESSION — RUNNING`
      : focus.status === 'paused'
        ? `${activeMode.shortLabel} SESSION — PAUSED`
        : focus.status === 'completed'
          ? `${activeMode.shortLabel} SESSION — COMPLETE`
          : `${activeMode.shortLabel} SESSION — READY`;

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const parsed = parseInt(customMinutes, 10);
    if (!Number.isNaN(parsed) && parsed > 0) {
      updateFocusMinutes(parsed);
    }
  };

  return (
    <div className="fs-view">
      <div className="fs-page-header">
        <div>
          <h2 className="fs-page-title font-serif">Focus.</h2>
          <p className="fs-page-subtitle">Custom focus intervals for deep developer work.</p>
        </div>

        <button
          type="button"
          className={`fs-mini-btn ${focus.chimeEnabled ? 'is-active' : ''}`}
          onClick={toggleFocusChime}
          aria-pressed={focus.chimeEnabled}
        >
          {focus.chimeEnabled ? (
            <>
              <Volume2 size={13} aria-hidden="true" /> Chime On
            </>
          ) : (
            <>
              <VolumeX size={13} aria-hidden="true" /> Muted
            </>
          )}
        </button>
      </div>

      {/* Mode tabs matching Focus screen */}
      <div className="fs-focus-mode-tabs" role="group" aria-label="Session mode">
        {Object.values(FOCUS_MODES).map((mode) => {
          const tabLabel =
            mode.id === 'focus' ? `FOCUS (${focusDurationMinutes}M)` : mode.label;
          return (
            <button
              key={mode.id}
              type="button"
              className={`fs-subtab font-mono ${focus.mode === mode.id ? 'is-active' : ''}`}
              onClick={() => {
                setFocusMode(mode.id);
              }}
              aria-pressed={focus.mode === mode.id}
            >
              {tabLabel}
            </button>
          );
        })}
      </div>

      {/* Timer Card */}
      <section className="fs-card fs-focus-stage" aria-label="Focus timer">
        <p className="fs-focus-status font-mono" aria-live="polite">
          <span
            className={`fs-status-dot ${focus.status === 'running' ? 'is-live' : ''}`}
            aria-hidden="true"
          />
          {statusText}
        </p>

        <div className="fs-focus-clock font-mono" aria-label="Remaining time">
          {formatMmSs(focus.remainingSeconds)}
        </div>

        <p className="fs-focus-elapsed font-mono">
          Elapsed {formatMmSs(elapsedSeconds)} · Planned {formatMmSs(focus.plannedSeconds)}
        </p>

        <div className="fs-progress-track fs-focus-track" aria-hidden="true">
          <div className="fs-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        {/* Presets + Custom duration */}
        <div className="fs-focus-durations">
          <div className="fs-preset-group" role="group" aria-label="Duration presets">
            {PRESET_MINUTES.map((mins) => (
              <button
                key={mins}
                type="button"
                className={`fs-pill-btn font-mono ${focusDurationMinutes === mins && focus.mode === 'focus' ? 'is-active' : ''}`}
                onClick={() => {
                  updateFocusMinutes(mins);
                  setCustomMinutes(String(mins));
                }}
                aria-pressed={focusDurationMinutes === mins && focus.mode === 'focus'}
              >
                {mins}m
              </button>
            ))}
          </div>

          <form className="fs-custom-duration" onSubmit={handleCustomSubmit}>
            <span className="fs-field-label font-mono">CUSTOM</span>
            <input
              type="number"
              min="1"
              max="180"
              className="fs-input fs-input--num font-mono"
              aria-label="Custom focus duration in minutes"
              value={customMinutes}
              onChange={(e) => setCustomMinutes(e.target.value)}
            />
            <span className="fs-field-label font-mono">min</span>
            <button type="submit" className="fs-mini-btn">
              Set
            </button>
          </form>
        </div>

        {/* Working on selector */}
        <div className="fs-working-on">
          <label htmlFor="demo-focus-task" className="fs-field-label font-mono">
            WORKING ON
          </label>
          <select
            id="demo-focus-task"
            className="fs-select fs-select--task"
            value={focus.linkedTaskId}
            onChange={(e) => setFocusLinkedTask(e.target.value)}
          >
            <option value="">No linked task</option>
            {derived.activeTasks.map((task) => (
              <option key={task.id} value={task.id}>
                {task.title}
              </option>
            ))}
          </select>
          {focus.linkedTaskId && (
            <button
              type="button"
              className="fs-mini-btn"
              onClick={() => setFocusLinkedTask('')}
            >
              Clear
            </button>
          )}
        </div>

        {linkedTask && (
          <button
            type="button"
            className="fs-linked-task-pill"
            onClick={() => onNavigate('tasks')}
          >
            <span className="fs-muted-tag">Linked task:</span>{' '}
            <strong>{linkedTask.title}</strong>
            <ArrowUpRight size={12} aria-hidden="true" />
          </button>
        )}

        {/* Primary Controls */}
        <div className="fs-focus-controls">
          {focus.status === 'running' ? (
            <button type="button" className="fs-white-btn fs-white-btn--lg" onClick={pauseFocus}>
              <Pause size={14} aria-hidden="true" />
              PAUSE
            </button>
          ) : (
            <button
              type="button"
              className="fs-white-btn fs-white-btn--lg"
              onClick={startOrResumeFocus}
            >
              <Play size={14} fill="currentColor" aria-hidden="true" />
              {focus.status === 'paused' ? 'RESUME' : 'START'}
            </button>
          )}

          {(focus.status === 'running' || focus.status === 'paused') && (
            <button
              type="button"
              className="fs-mini-btn fs-mini-btn--lg"
              onClick={cancelOrResetFocus}
            >
              <XCircle size={14} aria-hidden="true" />
              Cancel Session
            </button>
          )}

          <button
            type="button"
            className="fs-mini-btn fs-mini-btn--icon"
            onClick={cancelOrResetFocus}
            aria-label="Reset timer"
            title="Reset timer"
          >
            <RotateCcw size={14} aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
