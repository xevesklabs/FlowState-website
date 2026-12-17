import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import React from 'react';
import { renderToString } from 'react-dom/server';

import {
  RELEASE_VERSION,
  NSIS_DOWNLOAD_URL,
  MSI_DOWNLOAD_URL,
  RELEASE_TAG_URL,
  ISSUES_URL,
  BUG_REPORT_URL,
  FEATURE_SUGGESTION_URL,
  GENERAL_FEEDBACK_URL,
} from '../src/lib/release.js';
import { DOC_TOPICS, getDocTopic } from '../src/data/docsContent.js';
import { createDemoSnapshot } from '../src/components/showcase/demoData.js';
import { isHabitDoneToday, getHabitStreak } from '../src/components/showcase/useDemoWorkspace.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('release metadata points strictly to public FlowState-Releases v1.0.0 assets', () => {
  assert.equal(RELEASE_VERSION, '1.0.0');
  for (const url of [
    NSIS_DOWNLOAD_URL,
    MSI_DOWNLOAD_URL,
    RELEASE_TAG_URL,
    ISSUES_URL,
    BUG_REPORT_URL,
    FEATURE_SUGGESTION_URL,
    GENERAL_FEEDBACK_URL,
  ]) {
    assert.match(url, /^https:\/\/github\.com\/xevesklabs\/FlowState-Releases\//);
    assert.doesNotMatch(url, /FlowState-Private/i);
  }
  assert.ok(NSIS_DOWNLOAD_URL.endsWith('FlowState_1.0.0_x64-setup.exe'));
  assert.ok(MSI_DOWNLOAD_URL.endsWith('FlowState_1.0.0_x64_en-US.msi'));
});

test('createDemoSnapshot isolates mutations and habit helpers track checklist completions', () => {
  const first = createDemoSnapshot();
  const second = createDemoSnapshot();

  first.tasks[0].title = 'Mutated Task';
  first.habits[0].actions[0].completed = false;
  first.notes[0].tags.push('mutated');

  assert.notEqual(second.tasks[0].title, 'Mutated Task');
  assert.equal(second.habits[0].actions[0].completed, true);
  assert.equal(second.notes[0].tags.includes('mutated'), false);

  // Habit 1 has 2/2 completed actions -> done today -> baseStreak 4 + 1 = 5
  assert.equal(isHabitDoneToday(second.habits[0]), true);
  assert.equal(getHabitStreak(second.habits[0]), 5);

  // Habit 2 has 1/2 completed actions -> incomplete -> baseStreak 1 + 0 = 1
  assert.equal(isHabitDoneToday(second.habits[1]), false);
  assert.equal(getHabitStreak(second.habits[1]), 1);
  second.habits[1].actions[1].completed = true;
  assert.equal(isHabitDoneToday(second.habits[1]), true);
  assert.equal(getHabitStreak(second.habits[1]), 2);
});

test('vercel.json and sitemap.xml align with docs topics and public subpages', () => {
  const vercel = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'vercel.json'), 'utf8'));
  assert.deepEqual(vercel.rewrites, [{ source: '/(.*)', destination: '/index.html' }]);

  const sitemap = fs.readFileSync(path.join(ROOT_DIR, 'public/sitemap.xml'), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.ok(locs.includes('https://flowstate.xevesk.com/'));
  assert.ok(locs.includes('https://flowstate.xevesk.com/docs'));
  assert.ok(locs.includes('https://flowstate.xevesk.com/roadmap'));
  assert.ok(locs.includes('https://flowstate.xevesk.com/feedback'));

  for (const topic of DOC_TOPICS) {
    assert.ok(
      locs.includes(`https://flowstate.xevesk.com/docs/${topic.slug}`),
      `Missing sitemap entry for /docs/${topic.slug}`,
    );
    assert.equal(getDocTopic(topic.slug).slug, topic.slug);
  }
  assert.equal(getDocTopic('non-existent').slug, 'overview');
});

test('SSR render verifies interactive windows, download links, docs, roadmap, and feedback', async (t) => {
  const vite = await createServer({
    root: ROOT_DIR,
    logLevel: 'silent',
    server: { middlewareMode: true },
    appType: 'custom',
  });
  t.after(() => vite.close());

  const [
    { default: Hero },
    { default: Showcase },
    { default: Download },
    { default: Footer },
    { default: DocsPage },
    { default: RoadmapPage },
    { default: FeedbackPage },
    { FlowStateWindow },
  ] = await Promise.all([
    vite.ssrLoadModule('/src/sections/Hero.jsx'),
    vite.ssrLoadModule('/src/sections/Showcase.jsx'),
    vite.ssrLoadModule('/src/sections/Download.jsx'),
    vite.ssrLoadModule('/src/components/Footer.jsx'),
    vite.ssrLoadModule('/src/pages/DocsPage.jsx'),
    vite.ssrLoadModule('/src/pages/RoadmapPage.jsx'),
    vite.ssrLoadModule('/src/pages/FeedbackPage.jsx'),
    vite.ssrLoadModule('/src/components/showcase/FlowStateWindow.jsx'),
  ]);

  const heroHtml = renderToString(React.createElement(Hero));
  assert.ok(heroHtml.includes('Your focus,'));
  assert.ok(heroHtml.includes('Urgency Triage'));
  assert.ok(heroHtml.includes('Daily Launchpad'));
  assert.ok(heroHtml.includes('Start Deep Work'));
  assert.equal(heroHtml.includes('/screenshots/'), false);

  const showcaseHtml = renderToString(React.createElement(Showcase));
  assert.ok(showcaseHtml.includes('role="tablist"'));
  assert.ok(showcaseHtml.includes('30-Day Productivity Score'));
  assert.ok(showcaseHtml.includes('1 focus session'));
  assert.equal(showcaseHtml.includes('1 focus sessions'), false);
  assert.equal(showcaseHtml.includes('/screenshots/'), false);

  // Verify each interactive screen renders valid v1 controls directly
  const tasksWindowHtml = renderToString(
    React.createElement(FlowStateWindow, { activeScreen: 'tasks', onScreenChange: () => {} }),
  );
  assert.ok(tasksWindowHtml.includes('Tasks.'));
  assert.ok(tasksWindowHtml.includes('What needs to be done?'));
  assert.ok(tasksWindowHtml.includes('TO DO'));
  assert.ok(tasksWindowHtml.includes('IN PROGRESS'));
  assert.ok(tasksWindowHtml.includes('DONE'));
  assert.ok(tasksWindowHtml.includes('Overdue'));

  const habitsWindowHtml = renderToString(
    React.createElement(FlowStateWindow, { activeScreen: 'habits', onScreenChange: () => {} }),
  );
  assert.ok(habitsWindowHtml.includes('DAILY ACTION CHECKLIST (TODAY)'));
  assert.ok(habitsWindowHtml.includes('Pause Habit'));

  const notesWindowHtml = renderToString(
    React.createElement(FlowStateWindow, { activeScreen: 'notes', onScreenChange: () => {} }),
  );
  assert.ok(notesWindowHtml.includes('New Note'));
  assert.ok(notesWindowHtml.includes('Local-First Workflow'));
  assert.ok(notesWindowHtml.includes('CONNECTED TASKS &amp; HABITS'));

  const focusWindowHtml = renderToString(
    React.createElement(FlowStateWindow, { activeScreen: 'focus', onScreenChange: () => {} }),
  );
  assert.ok(focusWindowHtml.includes('FOCUS (25M)'));
  assert.ok(focusWindowHtml.includes('SHORT BREAK (5M)'));
  assert.ok(focusWindowHtml.includes('WORKING ON'));
  assert.ok(focusWindowHtml.includes('START'));
  assert.equal(focusWindowHtml.includes('fs-breathbar__center'), false);
  assert.equal(showcaseHtml.includes('showcase__caption'), false);
  for (const html of [heroHtml, showcaseHtml, tasksWindowHtml]) {
    assert.match(html, /<button[^>]+aria-label="Go to Dashboard"[^>]*><img[^>]+logo\.png[^>]*><\/button>/);
    assert.doesNotMatch(html, /Demo breadcrumb|fs-breathbar__tag/);
  }

  const downloadHtml = renderToString(React.createElement(Download));
  assert.ok(downloadHtml.includes('/api/downloads/windows'));
  assert.ok(downloadHtml.includes('FlowState_1.0.0_x64_en-US.msi'));
  assert.ok(downloadHtml.includes('More info'));

  const footerHtml = renderToString(React.createElement(Footer));
  assert.ok(footerHtml.includes('Website analytics:'));
  assert.ok(footerHtml.includes('/docs/privacy-and-backups'));

  const docsHtml = renderToString(React.createElement(DocsPage, { slug: 'privacy-and-backups' }));
  assert.ok(docsHtml.includes('Data Storage, Privacy &amp; Backups'));
  assert.ok(docsHtml.includes('Global Privacy Control'));

  const roadmapHtml = renderToString(React.createElement(RoadmapPage));
  assert.ok(roadmapHtml.includes('Product Stability &amp; Reliability'));
  assert.ok(roadmapHtml.includes('Feedback-Driven Improvements'));
  assert.equal(/\bv2\b/i.test(roadmapHtml), false);

  const feedbackHtml = renderToString(React.createElement(FeedbackPage));
  assert.ok(feedbackHtml.includes('FlowState-Releases'));
  assert.equal(feedbackHtml.includes('FlowState-Private'), false);
});
