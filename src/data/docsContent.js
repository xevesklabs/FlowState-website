import {
  MSI_DOWNLOAD_URL,
  NSIS_DOWNLOAD_URL,
  RELEASE_TAG_URL,
  RELEASE_VERSION,
} from '../lib/release.js';

export const DOC_TOPICS = [
  {
    slug: 'overview',
    label: 'Introduction',
    eyebrow: 'DOCS · OVERVIEW',
    title: 'FlowState v1.0.0 Overview',
    lead:
      'FlowState is a local-first Windows desktop productivity workspace combining Tasks, Habits, Notes, Connected Knowledge, and Focus sessions in one calm interface.',
    sections: [
      {
        heading: 'Designed for Local-First Focused Work',
        paragraphs: [
          'FlowState v1.0.0 runs natively on Windows 10 and Windows 11 (x64). Everything you create — tasks, notes, habit schedules, checklists, links, focus history, themes, and workspace layouts — is stored on your own PC without requiring an account or cloud subscription.',
          'The desktop shell opens with an adaptive Breath Bar at the top and a flexible workspace below. Use the Left Sidebar, Right Sidebar, or horizontal Topbar layout, or press Ctrl+K anywhere to jump across views and create items rapidly.',
        ],
      },
      {
        heading: 'Try the Interactive Demo vs Desktop App',
        paragraphs: [
          'The interactive previews on the home page let you test Dashboard triage, Kanban card moves, Markdown Write/Preview, Habit checklists, and Focus timers right in your browser using temporary in-memory demo data. Click the top-left logo in either preview anytime to return to Dashboard, or click Reset to restore defaults.',
          'The preview Focus timer starts idle so the top bar stays clear when opening Focus; once you manually start a session, the live countdown tracks across tabs, freezes when paused, and clears when cancelled, completed, or reset. For persistent local storage across sessions, global keyboard shortcuts, custom themes, JSON backups, and signed updates, download the native Windows desktop installer.',
        ],
      },
      {
        heading: 'What Is Included in v1.0.0',
        bullets: [
          'Dashboard command center with Urgency Triage, Daily Launchpad, and 30-day Productivity Score.',
          'Three-column Tasks Kanban board (To Do, In Progress, Done) with drag-and-drop and keyboard controls.',
          'Flexible Habits with daily, weekday, weekend, or custom weekday schedules and reusable action checklists.',
          'Markdown Notes workspace with Write / Preview mode, #tags, filters, and bidirectional links across Tasks, Habits, and Notes.',
          'Drift-resistant Focus and manual Break timers with task linking, session history, and restart recovery.',
          'Independent Theme Profiles (6 built-in themes + custom theme editor) and Workspace Layout Profiles.',
          'Versioned JSON Backup & Restore plus signed in-app Windows updates.',
        ],
      },
    ],
  },
  {
    slug: 'features',
    label: 'Features & Usage',
    eyebrow: 'DOCS · WORKSPACE MODULES',
    title: 'Features & Usage Guides',
    lead:
      'A practical guide to FlowState’s five core workspaces, Connected Knowledge linking, Command Palette, and customization.',
    sections: [
      {
        heading: 'Dashboard Command Center',
        paragraphs: [
          'Dashboard brings together Urgency Triage (up to six prioritized incomplete tasks with live countdowns and total overdue count), Daily Launchpad (today’s scheduled habits with direct check-in controls and Focus session status), and the 30-day Productivity Score heatmap.',
          'The 30-day score reflects only recorded habit completions and completed Focus sessions (`completed habits + 2 × completed focus sessions`), with full keyboard arrow navigation and accessible tooltips.',
        ],
      },
      {
        heading: 'Tasks Kanban & Overdue Triage',
        bullets: [
          'Workflow columns: organize tasks cleanly across To Do, In Progress, and Done.',
          'Derived Overdue status: overdue tasks stay highlighted in their current workflow column until completed or rescheduled; completing a task clears overdue highlighting automatically.',
          'Editing & deadlines: click any task card to open the task detail drawer to edit descriptions, priority (High / Medium / Low), local due date and time, or click Clear deadline.',
          'Filtering & accessibility: search titles and descriptions, filter by priority or deadline window (Overdue, Today, Next 7d, No deadline), drag cards or use keyboard Move / Complete controls, and confirm before deleting.',
        ],
      },
      {
        heading: 'Habits & Reusable Checklists',
        bullets: [
          'Schedules: set routines to Daily, Weekdays, Weekends, or Custom weekdays.',
          'Daily Action Checklists: break habits into reusable steps (`Incomplete`, `In Progress`, `Complete`), rename or reorder steps anytime, and archive steps without erasing past history.',
          'Streaks & Pause: unscheduled rest days never break an active streak. Pause a habit to move it out of today’s Launchpad while keeping all prior completion history.',
        ],
      },
      {
        heading: 'Notes & Connected Knowledge',
        bullets: [
          'Write & Preview: switch cleanly between plain/Markdown editing and a formatted Preview view with `#tags`, `All` / `Pinned` / `Linked` filters, and automatic local saving with clear status feedback.',
          'Connected Knowledge: link Notes, Tasks, and Habits bidirectionally in either direction. Open connected items directly from notes, tasks, or habits; unlinking always asks for confirmation and never deletes either item.',
        ],
      },
      {
        heading: 'Focus & Break Sessions',
        bullets: [
          'Presets & custom lengths: choose 15m, 25m, 45m, 60m, or 90m presets or any custom duration from 1 to 240 minutes, plus manual 5m Short Break and 15m Long Break modes.',
          'Task association & history: attach a session to any task with the Working On selector. Use Cancel Session to record a cancelled run or Reset to clear the timer cleanly.',
          'Restart recovery: active and paused sessions recover cleanly if FlowState is closed and reopened.',
        ],
      },
      {
        heading: 'Breath Bar, Themes & Workspace Layouts',
        bullets: [
          'Breath Bar & Ctrl+K: click the top-left FlowState logo or press Ctrl+K to open the Command Palette. The subtle breathing rhythm shifts from calm (4/4/6) to alert (2/3/3) when overdue tasks exist, respecting Quiet/Info preference and reduced motion.',
          'Themes vs Layouts: customize appearance independently using six built-in presets (Starlight, Midnight Cyan, Violet Dusk, Terminal Emerald, Solar Amber, High Contrast) or custom themes, and switch between Left Sidebar, Right Sidebar, Topbar, or floating panels without altering colors.',
        ],
      },
    ],
  },
  {
    slug: 'installation',
    label: 'Installation & Setup',
    eyebrow: 'DOCS · WINDOWS SETUP',
    title: 'Installation & Setup (Windows x64)',
    lead:
      'FlowState v1.0.0 supports Windows 10 and Windows 11 (64-bit) with two official installer formats.',
    sections: [
      {
        heading: 'Choose Your Installer',
        bullets: [
          `Per-User Installer (.exe — recommended for most users): installs cleanly into %LOCALAPPDATA%\\FlowState without administrator privileges. Download from ${NSIS_DOWNLOAD_URL}`,
          `Windows Installer (.msi — per-machine): installs into %ProgramFiles%\\FlowState for shared-PC/IT deployments. Download from ${MSI_DOWNLOAD_URL}`,
          `All v1.0.0 release assets and updater files are published at ${RELEASE_TAG_URL}`,
        ],
      },
      {
        heading: 'Windows Defender SmartScreen Notice (Unsigned Installers)',
        paragraphs: [
          'FlowState v1.0.0 installers are intentionally unsigned with an OS Authenticode certificate at launch (while in-app updates use mandatory cryptographic updater signatures). When launching a newly downloaded .exe or .msi installer on Windows, Microsoft Defender SmartScreen may display "Windows protected your PC".',
          'To proceed after verifying you downloaded directly from flowstate.xevesk.com or github.com/xevesklabs/FlowState-Releases, click More info and then Run anyway.',
        ],
      },
      {
        heading: 'System Requirements, Upgrades & Uninstall Safety',
        bullets: [
          'OS & Runtime: Windows 10 or Windows 11 (x64) with Microsoft Edge WebView2 (if missing, the installer runs the official Microsoft WebView2 bootstrapper automatically).',
          'Upgrades & Downgrade Protection: running a newer FlowState installer upgrades your app cleanly while keeping your workspace intact. Attempting to install an older version over a newer version is blocked automatically to protect database compatibility.',
          'Uninstall behavior: standard uninstallation removes application binaries while preserving your local workspace data by default.',
        ],
      },
    ],
  },
  {
    slug: 'privacy-and-backups',
    label: 'Data, Privacy & Backups',
    eyebrow: 'DOCS · PRIVACY & STORAGE',
    title: 'Data Storage, Privacy & Backups',
    lead:
      'FlowState keeps your productivity records strictly on your PC, provides full-workspace JSON backups with pre-restore safety snapshots, and gives you direct control over optional launch diagnostics.',
    sections: [
      {
        heading: 'Where Your Data Lives',
        paragraphs: [
          'All tasks, notes, habits, checklists, focus sessions, links, theme profiles, and workspace layouts are saved locally inside `%APPDATA%\\com.flowstate.app\\flowstate.db` using SQLite with write-ahead logging (WAL).',
          'There are no user accounts, no remote workspace sync, and no tracking of your task titles, notes, habits, or focus history.',
        ],
      },
      {
        heading: 'Telemetry Disclosure & One-Click Opt-Out',
        paragraphs: [
          'Desktop App: By default, FlowState may send one anonymous startup diagnostic ping (`app_open`) containing only a randomly generated local client ID, application version, OS platform string, and the `app_open` event label — never personal files, productivity records, or workspace contents. You can turn this off anytime under Settings → Privacy & Telemetry (which deletes the local client ID and prevents launch pings).',
          'Website Analytics: flowstate.xevesk.com uses privacy-conscious, cookieless session analytics (`web_page_view:<route>`, `web_showcase_tab:<tab>`, and `web_installer_click:<format>:<placement>` when an `.exe` or `.msi` installer link is clicked) sent with an ephemeral per-tab session ID (`sessionStorage`), coarse platform label (`web`), and website version (`website-1.0.0`). Click events measure link clicks only and never block downloads if analytics is disabled or blocked. The site honors Do Not Track (`DNT`) and Global Privacy Control (`GPC`) browser signals automatically, ignores typed demo inputs and URL query parameters, and can be toggled off anytime from the website footer.',
        ],
      },
      {
        heading: 'Backup & Restore Guarantees',
        bullets: [
          'JSON Export: use Settings → Backup & Restore → Export Backup to save a versioned `.json` snapshot (`flowstate-backup-YYYY-MM-DD.json`) via Windows Save As, with Copy Path and Open Folder actions.',
          'Validation & Preview Before Replace: importing a backup first validates file integrity and previews backup timestamp, format version, and record counts before touching your database.',
          'Pre-Restore Safety Snapshot: before replacing data during a confirmed restore, FlowState automatically saves a standalone SQLite safety copy under `%APPDATA%\\com.flowstate.app\\backups\\` (retaining the 3 most recent pre-restore snapshots) and rolls back cleanly if any error occurs.',
        ],
      },
    ],
  },
  {
    slug: 'updates-and-troubleshooting',
    label: 'Updates & Troubleshooting',
    eyebrow: 'DOCS · MAINTENANCE',
    title: 'Updates & Troubleshooting',
    lead:
      'How signed in-app updates work in FlowState v1.0.0 and how to resolve common Windows setup issues.',
    sections: [
      {
        heading: 'How In-App Updates Work',
        paragraphs: [
          'Open Settings → Software Updates and click Check for Updates (FlowState also performs one quiet startup check when launched). Available releases are verified against FlowState’s public Ed25519 updater key before download.',
          'FlowState never installs updates silently in the background without confirmation: click Update Now, watch download progress, and click Restart Now when ready.',
        ],
      },
      {
        heading: 'Common Troubleshooting Steps',
        bullets: [
          'SmartScreen blocks first launch: click More info → Run anyway on installers downloaded from FlowState-Releases.',
          'Installer aborts with newer-version notice: FlowState blocks accidental downgrades when a newer version is already installed. Use the same or newer version installer, or export a JSON backup first before uninstalling if intentionally testing.',
          'Offline or restricted network error on Update Check: your workspace remains fully usable offline; check internet/firewall access to github.com/xevesklabs/FlowState-Releases and retry later.',
          'Corrupted or incompatible backup file: FlowState leaves your current database untouched and displays a validation error if a selected file is malformed or from an incompatible future schema.',
          'Need a clean snapshot before troubleshooting? Always copy `%APPDATA%\\com.flowstate.app\\flowstate.db` or export via Settings → Backup & Restore before making manual changes.',
        ],
      },
    ],
  },
  {
    slug: 'changelog',
    label: 'Changelog (v1.0.0)',
    eyebrow: 'DOCS · RELEASE NOTES',
    title: 'FlowState v1.0.0 Changelog',
    lead: 'First public Windows desktop release — local-first productivity in Starlight monochrome.',
    sections: [
      {
        heading: 'v1.0.0 — Initial Public Release (Windows x64)',
        bullets: [
          'Dashboard & Triage: Urgency Triage, Daily Launchpad habit check-ins, and 30-Day Productivity Score heatmap.',
          'Core Workspaces: 3-column Tasks Kanban board with task detail drawer, Markdown Write/Preview Notes with #tags and bidirectional Connected Knowledge links, Habits with custom weekday schedules and reusable action checklists, and Focus + Break timers with task linking and restart recovery.',
          'Desktop Shell & Personalization: Adaptive Breath Bar with Ctrl+K Command Palette, Left/Right/Topbar layouts, floating panel options, 6 built-in themes + custom theme editor, and accessibility/reduced-motion support.',
          'Data Safety & Privacy: Local SQLite database (`flowstate.db`), versioned JSON Backup & Restore with pre-restore SQLite safety snapshots, forward-schema guard, bundled offline fonts, strict HTTPS production endpoints, and one-click telemetry opt-out in Settings.',
          'Windows Installers & Updates: Unsigned Windows x64 NSIS (.exe) and WiX (.msi) installers with official Starlight branding, upgrade preservation, cross-installer downgrade protection, and signed in-app update verification via FlowState-Releases.',
        ],
      },
    ],
  },
];

export function getDocTopic(slug) {
  if (!slug) return DOC_TOPICS[0];
  return DOC_TOPICS.find((t) => t.slug === slug) || DOC_TOPICS[0];
}
