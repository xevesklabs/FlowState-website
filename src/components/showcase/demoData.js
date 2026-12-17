export const DEMO_INITIAL_TASKS = [
  {
    id: 'task-1',
    title: 'Review accessibility contrast',
    description: 'Check Starlight focus rings and badge contrast across themes.',
    priority: 'Medium',
    status: 'todo',
    deadlineLabel: 'Due in 17 hours',
    dueMeta: 'Today, 6:00 PM',
    overdue: false,
  },
  {
    id: 'task-2',
    title: 'Audit release checklist',
    description: 'Verify Windows installer hashes and signed update manifest.',
    priority: 'High',
    status: 'in_progress',
    deadlineLabel: 'Due tomorrow',
    dueMeta: 'Tomorrow, 6:00 PM',
    overdue: false,
  },
  {
    id: 'task-3',
    title: 'Finish migration smoke test',
    description: 'Confirm schema guard blocks older app downgrades safely.',
    priority: 'High',
    status: 'todo',
    deadlineLabel: 'Overdue 2h',
    dueMeta: 'Earlier today',
    overdue: true,
  },
  {
    id: 'task-4',
    title: 'Refine keyboard shortcuts',
    description: 'Test arrow-key card transitions across To Do, In Progress, Done.',
    priority: 'Medium',
    status: 'todo',
    deadlineLabel: 'Due in 3 days',
    dueMeta: 'In 3 days',
    overdue: false,
  },
  {
    id: 'task-5',
    title: 'Verify backup restore flow',
    description: 'Validate JSON backup preview before transactional restore.',
    priority: 'Low',
    status: 'completed',
    deadlineLabel: 'Completed',
    dueMeta: 'Completed earlier',
    overdue: false,
  },
];

// 29 historical days (today's cell is computed live from habit check-ins)
const DEEP_WORK_HISTORY = [
  false, true, true, false, true, true, true,
  false, true, false, true, true, true, false,
  true, true, false, true, true, false, true,
  true, false, true, true, true, true, true, false,
];

const SHUTDOWN_HISTORY = [
  false, false, true, true, false, true, false,
  false, true, true, false, false, true, false,
  true, false, true, false, true, true, false,
  false, true, false, true, false, true, false, true,
];

export const DEMO_INITIAL_HABITS = [
  {
    id: 'habit-1',
    title: 'Daily Deep Work Block',
    schedule: 'daily',
    baseStreak: 4,
    paused: false,
    history: DEEP_WORK_HISTORY,
    actions: [
      { id: 'act-1', title: 'Close chat apps', completed: true },
      { id: 'act-2', title: 'Start 45m Focus session', completed: true },
    ],
  },
  {
    id: 'habit-2',
    title: 'Evening Workspace Shutdown',
    schedule: 'daily',
    baseStreak: 1,
    paused: false,
    history: SHUTDOWN_HISTORY,
    actions: [
      { id: 'act-3', title: 'Review open tasks', completed: true },
      { id: 'act-4', title: 'Export workspace backup', completed: false },
    ],
  },
];

export const DEMO_INITIAL_NOTES = [
  {
    id: 'note-1',
    title: 'v1.0 Workspace Guide',
    content:
      '## Local-First Workflow\n\nEverything stays in **local SQLite** with transactional JSON backups.\n\n- Triage urgent tasks from Dashboard\n- Connect notes, tasks, and habits directly\n- Switch themes or layout modes anytime',
    tags: ['workflow', 'sqlite'],
    pinned: true,
    updatedLabel: 'Today, 12:59 AM',
    links: [
      { type: 'task', id: 'task-2' },
      { type: 'habit', id: 'habit-1' },
    ],
  },
  {
    id: 'note-2',
    title: 'Release Verification Notes',
    content:
      '## Upgrade Safety Checklist\n\n- Forward schema version guard active\n- Pre-restore safety snapshot before apply\n- Launch telemetry opt-out configurable in Settings',
    tags: ['release'],
    pinned: false,
    updatedLabel: 'Yesterday, 6:15 PM',
    links: [{ type: 'task', id: 'task-5' }],
  },
  {
    id: 'note-3',
    title: 'Keyboard Navigation Map',
    content:
      '## Fast Navigation\n\nMove Kanban cards between **To Do**, **In Progress**, and **Done** using card arrows or keyboard controls, and jump straight between linked notes and tasks.',
    tags: ['workflow'],
    pinned: false,
    updatedLabel: 'Dec 15, 4:20 PM',
    links: [{ type: 'task', id: 'task-4' }],
  },
];

export const DEMO_BASE_ACTIVITY_DAYS = [
  0, 1, 2, 1, 3, 2, 1, 0, 2, 1,
  3, 2, 1, 0, 2, 3, 1, 2, 3, 1,
  2, 2, 0, 3, 2, 1, 2, 3, 2,
];

export const FOCUS_MODES = {
  focus: { id: 'focus', label: 'FOCUS (25M)', shortLabel: 'FOCUS', defaultMinutes: 25 },
  shortBreak: { id: 'shortBreak', label: 'SHORT BREAK (5M)', shortLabel: 'SHORT BREAK', defaultMinutes: 5 },
  longBreak: { id: 'longBreak', label: 'LONG BREAK (15M)', shortLabel: 'LONG BREAK', defaultMinutes: 15 },
};

export const DEMO_INITIAL_FOCUS = {
  mode: 'focus',
  plannedSeconds: 25 * 60,
  remainingSeconds: 24 * 60 + 51,
  status: 'paused', // 'idle' | 'running' | 'paused' | 'completed'
  endAtMs: null,
  chimeEnabled: true,
  linkedTaskId: 'task-2',
  completedSessions: 1,
};

export function createDemoSnapshot() {
  return {
    tasks: DEMO_INITIAL_TASKS.map((t) => ({ ...t })),
    habits: DEMO_INITIAL_HABITS.map((h) => ({
      ...h,
      history: [...h.history],
      actions: h.actions.map((a) => ({ ...a })),
    })),
    notes: DEMO_INITIAL_NOTES.map((n) => ({
      ...n,
      tags: [...n.tags],
      links: n.links.map((l) => ({ ...l })),
    })),
    focus: { ...DEMO_INITIAL_FOCUS },
  };
}
