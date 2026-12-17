import { useState, useMemo } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';

const COLUMNS = [
  { id: 'todo', title: 'TO DO', dotColor: '#8d9299', emptyLabel: 'No To Do tasks' },
  { id: 'in_progress', title: 'IN PROGRESS', dotColor: '#d99b43', emptyLabel: 'Nothing in progress' },
  { id: 'completed', title: 'DONE', dotColor: '#6fbf8a', emptyLabel: 'No completed tasks yet' },
];

export function TasksView({ workspace }) {
  const {
    tasks,
    lastDeletedTask,
    addTask,
    moveTaskStatus,
    toggleTaskComplete,
    deleteTask,
    undoDeleteTask,
  } = workspace;

  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState('Medium');
  const [newDeadline, setNewDeadline] = useState('Today');
  const [boardFilter, setBoardFilter] = useState('all'); // 'all' | 'todo' | 'in_progress' | 'completed'
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    if (addTask({ title: newTitle, priority: newPriority, deadlinePreset: newDeadline })) {
      setNewTitle('');
      if (boardFilter === 'completed') setBoardFilter('all');
    }
  };

  const counts = useMemo(() => {
    const todo = tasks.filter((t) => t.status === 'todo').length;
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const overdue = tasks.filter((t) => t.status !== 'completed' && t.overdue).length;
    return { all: tasks.length, todo, inProgress, completed, overdue };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      if (overdueOnly && (t.status === 'completed' || !t.overdue)) return false;
      if (q && !`${t.title} ${t.description} ${t.priority}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tasks, overdueOnly, searchQuery]);

  const visibleColumns =
    boardFilter === 'all' ? COLUMNS : COLUMNS.filter((c) => c.id === boardFilter);

  return (
    <div className="fs-view">
      <div className="fs-page-header">
        <div>
          <h2 className="fs-page-title font-serif">Tasks.</h2>
          <p className="fs-page-subtitle">
            Capture work, track urgency, and move cards across workflow stages.
          </p>
        </div>
      </div>

      {/* Create Form matching Tasks.jsx */}
      <form className="fs-card fs-task-create" onSubmit={handleCreate}>
        <label htmlFor="demo-new-task" className="sr-only">
          New task title
        </label>
        <input
          id="demo-new-task"
          type="text"
          className="fs-input fs-input--title"
          placeholder="What needs to be done?"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <div className="fs-task-create__row">
          <div className="fs-task-create__controls">
            <label className="fs-field-inline">
              <span className="fs-field-label">Priority</span>
              <select
                className="fs-select"
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
                aria-label="New task priority"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </label>

            <div className="fs-deadline-presets" role="group" aria-label="Deadline preset">
              {['Today', 'Tomorrow', '+1 Week'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`fs-chip ${newDeadline === preset ? 'is-active' : ''}`}
                  onClick={() => setNewDeadline(preset)}
                  aria-pressed={newDeadline === preset}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="fs-white-btn" disabled={!newTitle.trim()}>
            <Plus size={13} aria-hidden="true" />
            Create Task
          </button>
        </div>
      </form>

      {/* Filters & Search */}
      <div className="fs-tasks-toolbar">
        <div className="fs-board-tabs" role="group" aria-label="Board filter">
          {[
            { id: 'all', label: 'ALL BOARDS', count: counts.all },
            { id: 'todo', label: 'TO DO', count: counts.todo },
            { id: 'in_progress', label: 'IN PROGRESS', count: counts.inProgress },
            { id: 'completed', label: 'DONE', count: counts.completed },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className={`fs-subtab font-mono ${boardFilter === item.id ? 'is-active' : ''}`}
              onClick={() => setBoardFilter(item.id)}
              aria-pressed={boardFilter === item.id}
            >
              {item.label} <span className="fs-subtab__count">{item.count}</span>
            </button>
          ))}
        </div>

        <div className="fs-tasks-right-tools">
          <button
            type="button"
            className={`fs-overdue-btn font-mono ${overdueOnly ? 'is-active' : ''}`}
            onClick={() => setOverdueOnly((v) => !v)}
            aria-pressed={overdueOnly}
          >
            <AlertCircle size={12} aria-hidden="true" />
            Overdue <span className="fs-subtab__count">{counts.overdue}</span>
          </button>

          <div className="fs-search-wrap">
            <Search size={13} className="fs-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="fs-input fs-input--search"
              placeholder="Search tasks..."
              aria-label="Search tasks"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="fs-icon-btn"
                aria-label="Clear task search"
                onClick={() => setSearchQuery('')}
              >
                <X size={12} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {lastDeletedTask && (
        <div className="fs-undo-banner" role="status">
          <span>
            Removed <strong>{lastDeletedTask.title}</strong>
          </span>
          <button type="button" className="fs-mini-btn" onClick={undoDeleteTask}>
            <RotateCcw size={11} aria-hidden="true" /> Undo
          </button>
        </div>
      )}

      {/* 3-Column Kanban Board */}
      <div
        className={`fs-kanban-grid ${
          visibleColumns.length === 1 ? 'fs-kanban-grid--single' : ''
        }`}
      >
        {visibleColumns.map((col) => {
          const colTasks = filteredTasks.filter((t) => t.status === col.id);
          return (
            <section key={col.id} className="fs-kanban-col" aria-label={col.title}>
              <div className="fs-kanban-col__header">
                <span className="fs-kanban-col__title font-mono">
                  <span
                    className="fs-col-dot"
                    style={{ backgroundColor: col.dotColor }}
                    aria-hidden="true"
                  />
                  {col.title}
                </span>
                <span className="fs-pill font-mono">{colTasks.length}</span>
              </div>

              <div className="fs-kanban-cards">
                {colTasks.length === 0 ? (
                  <div className="fs-col-empty">
                    <span>{overdueOnly || searchQuery ? 'No matching tasks' : col.emptyLabel}</span>
                    {(overdueOnly || searchQuery) && (
                      <button
                        type="button"
                        className="fs-mini-btn"
                        onClick={() => {
                          setOverdueOnly(false);
                          setSearchQuery('');
                        }}
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                ) : (
                  colTasks.map((task) => {
                    const isCompleted = task.status === 'completed';
                    const isOverdue = !isCompleted && task.overdue;
                    return (
                      <article
                        key={task.id}
                        className={`fs-task-card ${isCompleted ? 'is-completed' : ''}`}
                      >
                        <div className="fs-task-card__top">
                          <span className="fs-priority-tag">
                            <span
                              className={`fs-priority-dot fs-priority-dot--${task.priority.toLowerCase()}`}
                              aria-hidden="true"
                            />
                            {task.priority}
                          </span>

                          <div className="fs-task-card__actions">
                            <button
                              type="button"
                              className="fs-icon-btn"
                              onClick={() => toggleTaskComplete(task.id)}
                              aria-label={
                                isCompleted
                                  ? `Reopen "${task.title}"`
                                  : `Complete "${task.title}"`
                              }
                              title={isCompleted ? 'Reopen task' : 'Complete task'}
                            >
                              {isCompleted ? (
                                <RotateCcw size={13} aria-hidden="true" />
                              ) : (
                                <CheckCircle2 size={13} aria-hidden="true" />
                              )}
                            </button>
                            <button
                              type="button"
                              className="fs-icon-btn fs-icon-btn--danger"
                              onClick={() => deleteTask(task.id)}
                              aria-label={`Delete "${task.title}"`}
                              title="Delete task"
                            >
                              <Trash2 size={13} aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        <p className="fs-task-card__title">{task.title}</p>

                        <div className="fs-task-card__bottom">
                          <span
                            className={`fs-task-due font-mono ${
                              isCompleted ? 'is-done' : isOverdue ? 'is-overdue' : ''
                            }`}
                          >
                            {isCompleted ? 'Completed' : task.deadlineLabel}
                          </span>

                          <div className="fs-move-btns">
                            {task.status !== 'todo' && (
                              <button
                                type="button"
                                className="fs-move-btn"
                                onClick={() =>
                                  moveTaskStatus(
                                    task.id,
                                    task.status === 'completed' ? 'in_progress' : 'todo'
                                  )
                                }
                                aria-label={`Move "${task.title}" back`}
                                title="Move left"
                              >
                                <ArrowLeft size={12} aria-hidden="true" />
                              </button>
                            )}
                            {task.status !== 'completed' && (
                              <button
                                type="button"
                                className="fs-move-btn"
                                onClick={() =>
                                  moveTaskStatus(
                                    task.id,
                                    task.status === 'todo' ? 'in_progress' : 'completed'
                                  )
                                }
                                aria-label={`Move "${task.title}" forward`}
                                title="Move right"
                              >
                                <ArrowRight size={12} aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
