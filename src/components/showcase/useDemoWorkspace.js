import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { createDemoSnapshot, FOCUS_MODES } from './demoData.js';

function countWords(text) {
  const trimmed = (text || '').trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function getHabitCompletedCount(habit) {
  return habit.actions.filter((a) => a.completed).length;
}

export function isHabitDoneToday(habit) {
  if (habit.actions.length === 0) return Boolean(habit.manualDoneToday);
  return habit.actions.every((a) => a.completed);
}

export function getHabitStreak(habit) {
  return habit.baseStreak + (isHabitDoneToday(habit) ? 1 : 0);
}

export function useDemoWorkspace() {
  const [snapshot, setSnapshot] = useState(createDemoSnapshot);
  const [lastDeletedTask, setLastDeletedTask] = useState(null);
  const [resetEpoch, setResetEpoch] = useState(0);
  const [focusDurationMinutes, setFocusDurationMinutesState] = useState(25);
  const nextIdRef = useRef(100);

  const makeId = (prefix) => {
    nextIdRef.current += 1;
    return `${prefix}-${nextIdRef.current}`;
  };

  // Drift-resistant countdown tick anchored to endAtMs while running
  useEffect(() => {
    if (snapshot.focus.status !== 'running' || !snapshot.focus.endAtMs) return undefined;

    const tick = () => {
      setSnapshot((prev) => {
        if (prev.focus.status !== 'running' || !prev.focus.endAtMs) return prev;
        const left = Math.max(0, Math.ceil((prev.focus.endAtMs - Date.now()) / 1000));
        if (left === 0) {
          return {
            ...prev,
            focus: {
              ...prev.focus,
              remainingSeconds: 0,
              status: 'completed',
              endAtMs: null,
              completedSessions:
                prev.focus.mode === 'focus'
                  ? prev.focus.completedSessions + 1
                  : prev.focus.completedSessions,
            },
          };
        }
        if (left === prev.focus.remainingSeconds) return prev;
        return {
          ...prev,
          focus: {
            ...prev.focus,
            remainingSeconds: left,
          },
        };
      });
    };

    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [snapshot.focus.status, snapshot.focus.endAtMs]);

  const resetDemo = useCallback(() => {
    setSnapshot(createDemoSnapshot());
    setLastDeletedTask(null);
    setFocusDurationMinutesState(25);
    setResetEpoch((n) => n + 1);
  }, []);

  // --- Tasks Actions ---
  const addTask = useCallback(({ title, priority = 'Medium', deadlinePreset = 'Today' }) => {
    const clean = title.trim();
    if (!clean) return false;
    const dueMetaMap = {
      Today: 'Today, 6:00 PM',
      Tomorrow: 'Tomorrow, 6:00 PM',
      '+1 Week': 'In 7 days',
      Overdue: '1 hour ago',
    };
    const deadlineLabelMap = {
      Today: 'Due today',
      Tomorrow: 'Due tomorrow',
      '+1 Week': 'Due in 7 days',
      Overdue: 'Overdue 1h',
    };
    const newTask = {
      id: makeId('task'),
      title: clean,
      description: '',
      priority,
      status: 'todo',
      deadlineLabel: deadlineLabelMap[deadlinePreset] || 'Due today',
      dueMeta: dueMetaMap[deadlinePreset] || 'Today, 6:00 PM',
      overdue: deadlinePreset === 'Overdue',
    };
    setSnapshot((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
    return true;
  }, []);

  const moveTaskStatus = useCallback((taskId, nextStatus) => {
    setSnapshot((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) => {
        if (task.id !== taskId) return task;
        return {
          ...task,
          status: nextStatus,
        };
      }),
    }));
  }, []);

  const toggleTaskComplete = useCallback((taskId) => {
    setSnapshot((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) => {
        if (task.id !== taskId) return task;
        const nextStatus = task.status === 'completed' ? 'todo' : 'completed';
        return { ...task, status: nextStatus };
      }),
    }));
  }, []);

  const deleteTask = useCallback((taskId) => {
    setSnapshot((prev) => {
      const target = prev.tasks.find((t) => t.id === taskId);
      if (target) setLastDeletedTask(target);
      return {
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
        notes: prev.notes.map((n) => ({
          ...n,
          links: n.links.filter((l) => !(l.type === 'task' && l.id === taskId)),
        })),
        focus: {
          ...prev.focus,
          linkedTaskId: prev.focus.linkedTaskId === taskId ? '' : prev.focus.linkedTaskId,
        },
      };
    });
  }, []);

  const undoDeleteTask = useCallback(() => {
    setLastDeletedTask((pending) => {
      if (!pending) return null;
      setSnapshot((prev) => ({
        ...prev,
        tasks: [pending, ...prev.tasks],
      }));
      return null;
    });
  }, []);

  // --- Habits Actions ---
  const addHabit = useCallback(({ title, schedule = 'daily' }) => {
    const clean = title.trim();
    if (!clean) return false;
    const newHabit = {
      id: makeId('habit'),
      title: clean,
      schedule,
      baseStreak: 0,
      paused: false,
      history: Array.from({ length: 29 }, () => false),
      actions: [{ id: makeId('act'), title: 'Complete daily check-in', completed: false }],
    };
    setSnapshot((prev) => ({
      ...prev,
      habits: [...prev.habits, newHabit],
    }));
    return newHabit.id;
  }, []);

  const toggleHabitToday = useCallback((habitId) => {
    setSnapshot((prev) => ({
      ...prev,
      habits: prev.habits.map((habit) => {
        if (habit.id !== habitId) return habit;
        const currentlyDone = isHabitDoneToday(habit);
        const nextVal = !currentlyDone;
        if (habit.actions.length === 0) {
          return { ...habit, manualDoneToday: nextVal };
        }
        return {
          ...habit,
          actions: habit.actions.map((a) => ({ ...a, completed: nextVal })),
        };
      }),
    }));
  }, []);

  const toggleHabitAction = useCallback((habitId, actionId) => {
    setSnapshot((prev) => ({
      ...prev,
      habits: prev.habits.map((habit) => {
        if (habit.id !== habitId) return habit;
        return {
          ...habit,
          actions: habit.actions.map((a) =>
            a.id === actionId ? { ...a, completed: !a.completed } : a
          ),
        };
      }),
    }));
  }, []);

  const addHabitAction = useCallback((habitId, title) => {
    const clean = title.trim();
    if (!clean) return false;
    setSnapshot((prev) => ({
      ...prev,
      habits: prev.habits.map((habit) => {
        if (habit.id !== habitId) return habit;
        return {
          ...habit,
          actions: [
            ...habit.actions,
            { id: makeId('act'), title: clean, completed: false },
          ],
        };
      }),
    }));
    return true;
  }, []);

  const toggleHabitPaused = useCallback((habitId) => {
    setSnapshot((prev) => ({
      ...prev,
      habits: prev.habits.map((habit) =>
        habit.id === habitId ? { ...habit, paused: !habit.paused } : habit
      ),
    }));
  }, []);

  const deleteHabit = useCallback((habitId) => {
    setSnapshot((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== habitId),
      notes: prev.notes.map((n) => ({
        ...n,
        links: n.links.filter((l) => !(l.type === 'habit' && l.id === habitId)),
      })),
    }));
  }, []);

  // --- Notes Actions ---
  const addNote = useCallback(() => {
    const id = makeId('note');
    const note = {
      id,
      title: 'Untitled Note',
      content: 'Write Markdown notes locally...\n\n- Captured in local SQLite\n- Link to tasks or habits below',
      tags: ['draft'],
      pinned: false,
      updatedLabel: 'Just now',
      links: [],
    };
    setSnapshot((prev) => ({
      ...prev,
      notes: [note, ...prev.notes],
    }));
    return id;
  }, []);

  const updateNote = useCallback((noteId, patch) => {
    setSnapshot((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === noteId ? { ...n, ...patch, updatedLabel: 'Saved just now' } : n
      ),
    }));
  }, []);

  const toggleNotePin = useCallback((noteId) => {
    setSnapshot((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === noteId ? { ...n, pinned: !n.pinned } : n
      ),
    }));
  }, []);

  const addNoteTag = useCallback((noteId, rawTag) => {
    const tag = rawTag.trim().toLowerCase().replace(/^#+/, '').replace(/\s+/g, '-');
    if (!tag) return false;
    setSnapshot((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => {
        if (n.id !== noteId || n.tags.includes(tag)) return n;
        return { ...n, tags: [...n.tags, tag], updatedLabel: 'Saved just now' };
      }),
    }));
    return true;
  }, []);

  const removeNoteTag = useCallback((noteId, tagToRemove) => {
    setSnapshot((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === noteId
          ? { ...n, tags: n.tags.filter((t) => t !== tagToRemove), updatedLabel: 'Saved just now' }
          : n
      ),
    }));
  }, []);

  const addNoteLink = useCallback((noteId, type, targetId) => {
    setSnapshot((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => {
        if (n.id !== noteId) return n;
        if (n.links.some((l) => l.type === type && l.id === targetId)) return n;
        return { ...n, links: [...n.links, { type, id: targetId }] };
      }),
    }));
  }, []);

  const removeNoteLink = useCallback((noteId, type, targetId) => {
    setSnapshot((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === noteId
          ? { ...n, links: n.links.filter((l) => !(l.type === type && l.id === targetId)) }
          : n
      ),
    }));
  }, []);

  const deleteNote = useCallback((noteId) => {
    setSnapshot((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId),
    }));
  }, []);

  // --- Focus Actions ---
  const setFocusMode = useCallback((modeId) => {
    const mode = FOCUS_MODES[modeId] || FOCUS_MODES.focus;
    const secs =
      mode.id === 'focus' ? focusDurationMinutes * 60 : mode.defaultMinutes * 60;
    setSnapshot((prev) => ({
      ...prev,
      focus: {
        ...prev.focus,
        mode: mode.id,
        plannedSeconds: secs,
        remainingSeconds: secs,
        status: 'idle',
        endAtMs: null,
      },
    }));
  }, [focusDurationMinutes]);

  const setFocusDurationMinutes = useCallback((minutes) => {
    const clamped = Math.max(1, Math.min(240, Number(minutes) || 25));
    const secs = clamped * 60;
    setFocusDurationMinutesState(clamped);
    setSnapshot((prev) => ({
      ...prev,
      focus: {
        ...prev.focus,
        mode: 'focus',
        plannedSeconds: secs,
        remainingSeconds: secs,
        status: 'idle',
        endAtMs: null,
      },
    }));
  }, []);

  const startOrResumeFocus = useCallback(() => {
    setSnapshot((prev) => {
      const baseRemaining =
        prev.focus.status === 'completed' || prev.focus.remainingSeconds <= 0
          ? prev.focus.plannedSeconds
          : prev.focus.remainingSeconds;
      return {
        ...prev,
        focus: {
          ...prev.focus,
          remainingSeconds: baseRemaining,
          status: 'running',
          endAtMs: Date.now() + baseRemaining * 1000,
        },
      };
    });
  }, []);

  const pauseFocus = useCallback(() => {
    setSnapshot((prev) => {
      if (prev.focus.status !== 'running') return prev;
      const left = prev.focus.endAtMs
        ? Math.max(0, Math.ceil((prev.focus.endAtMs - Date.now()) / 1000))
        : prev.focus.remainingSeconds;
      return {
        ...prev,
        focus: {
          ...prev.focus,
          remainingSeconds: left,
          status: 'paused',
          endAtMs: null,
        },
      };
    });
  }, []);

  const cancelOrResetFocus = useCallback(() => {
    setSnapshot((prev) => ({
      ...prev,
      focus: {
        ...prev.focus,
        remainingSeconds: prev.focus.plannedSeconds,
        status: 'idle',
        endAtMs: null,
      },
    }));
  }, []);

  const toggleFocusChime = useCallback(() => {
    setSnapshot((prev) => ({
      ...prev,
      focus: { ...prev.focus, chimeEnabled: !prev.focus.chimeEnabled },
    }));
  }, []);

  const setFocusLinkedTask = useCallback((taskId) => {
    setSnapshot((prev) => ({
      ...prev,
      focus: { ...prev.focus, linkedTaskId: taskId },
    }));
  }, []);

  // --- Derived Metrics ---
  const derived = useMemo(() => {
    const activeTasks = snapshot.tasks.filter((t) => t.status !== 'completed');
    const overdueTasks = activeTasks.filter((t) => t.overdue);
    const activeHabits = snapshot.habits.filter((h) => !h.paused);
    const completedHabitsToday = activeHabits.filter((h) => isHabitDoneToday(h));
    const habitCheckInsToday = activeHabits.reduce((sum, h) => sum + getHabitCompletedCount(h), 0);

    return {
      activeTasks,
      overdueTasks,
      activeHabits,
      completedHabitsTodayCount: completedHabitsToday.length,
      habitCheckInsToday,
      getNoteWordCount: (note) => countWords(note.content),
    };
  }, [snapshot]);

  return {
    ...snapshot,
    derived,
    lastDeletedTask,
    resetEpoch,
    focusDurationMinutes,
    resetDemo,
    addTask,
    moveTaskStatus,
    toggleTaskComplete,
    deleteTask,
    undoDeleteTask,
    addHabit,
    toggleHabitToday,
    toggleHabitAction,
    addHabitAction,
    toggleHabitPaused,
    deleteHabit,
    addNote,
    updateNote,
    toggleNotePin,
    addNoteTag,
    removeNoteTag,
    addNoteLink,
    removeNoteLink,
    deleteNote,
    setFocusMode,
    setFocusDurationMinutes,
    startOrResumeFocus,
    pauseFocus,
    cancelOrResetFocus,
    toggleFocusChime,
    setFocusLinkedTask,
  };
}
