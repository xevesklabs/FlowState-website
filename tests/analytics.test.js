import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createWebsiteAnalytics,
  normalizePageRoute,
  WEBSITE_ANALYTICS_VERSION,
  SESSION_ID_KEY,
  ANALYTICS_OPT_OUT_KEY,
} from '../src/lib/analytics.js';

function makeMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test('normalizePageRoute strips queries/hashes and maps unknown paths to /other', () => {
  assert.equal(normalizePageRoute('/?utm_source=test#hero'), '/');
  assert.equal(normalizePageRoute('/docs/privacy-and-backups#telemetry'), '/docs/privacy-and-backups');
  assert.equal(normalizePageRoute('/docs/unknown-secret'), '/docs/other');
  assert.equal(normalizePageRoute('/private/admin?token=123'), '/other');
});

test('trackPageView sends coarse session-scoped payload and deduplicates consecutive repeats', async () => {
  const calls = [];
  const sessionStore = makeMemoryStorage();
  const localStore = makeMemoryStorage();

  const analytics = createWebsiteAnalytics({
    endpoint: 'https://api.example/api/telemetry/ping',
    getNavigator: () => ({ doNotTrack: '0', globalPrivacyControl: false }),
    getLocalStorage: () => localStore,
    getSessionStorage: () => sessionStore,
    getCrypto: () => ({ randomUUID: () => '11111111-2222-3333-4444-555555555555' }),
    fetchImpl: async (url, opts) => {
      calls.push({ url, opts });
    },
  });

  assert.equal(await analytics.trackPageView('/'), true);
  // StrictMode / duplicate effect on same route must not double-send
  assert.equal(await analytics.trackPageView('/?ref=dupe'), false);
  assert.equal(await analytics.trackPageView('/docs'), true);

  assert.equal(calls.length, 2);
  const firstPayload = JSON.parse(calls[0].opts.body);
  assert.deepEqual(firstPayload, {
    clientId: 'web-11111111-2222-3333-4444-555555555555',
    appVersion: WEBSITE_ANALYTICS_VERSION,
    platform: 'web',
    event: 'web_page_view:/',
  });
  assert.equal(JSON.parse(calls[1].opts.body).event, 'web_page_view:/docs');
  assert.equal(sessionStore.getItem(SESSION_ID_KEY), 'web-11111111-2222-3333-4444-555555555555');
});

test('analytics respects Do Not Track and Global Privacy Control signals', async () => {
  let called = 0;
  const gpcAnalytics = createWebsiteAnalytics({
    getNavigator: () => ({ globalPrivacyControl: true }),
    getLocalStorage: () => makeMemoryStorage(),
    getSessionStorage: () => makeMemoryStorage(),
    fetchImpl: async () => { called += 1; },
  });
  assert.equal(gpcAnalytics.isEnabled(), false);
  assert.equal(await gpcAnalytics.trackPageView('/'), false);

  const dntAnalytics = createWebsiteAnalytics({
    getNavigator: () => ({ doNotTrack: '1' }),
    getLocalStorage: () => makeMemoryStorage(),
    getSessionStorage: () => makeMemoryStorage(),
    fetchImpl: async () => { called += 1; },
  });
  assert.equal(dntAnalytics.isEnabled(), false);
  assert.equal(await dntAnalytics.trackShowcaseTab('tasks'), false);
  assert.equal(called, 0);
});

test('setOptOut persists preference, clears session ID, and blocks further pings', async () => {
  const localStore = makeMemoryStorage();
  const sessionStore = makeMemoryStorage({ [SESSION_ID_KEY]: 'web-existing' });
  let called = 0;

  const analytics = createWebsiteAnalytics({
    getNavigator: () => ({}),
    getLocalStorage: () => localStore,
    getSessionStorage: () => sessionStore,
    fetchImpl: async () => { called += 1; },
  });

  analytics.setOptOut(true);
  assert.equal(localStore.getItem(ANALYTICS_OPT_OUT_KEY), 'true');
  assert.equal(sessionStore.getItem(SESSION_ID_KEY), null);
  assert.equal(analytics.isEnabled(), false);
  assert.equal(await analytics.trackPageView('/'), false);
  assert.equal(called, 0);
});

test('trackShowcaseTab validates allowed tabs and swallows network failures', async () => {
  const events = [];
  const analytics = createWebsiteAnalytics({
    getNavigator: () => ({}),
    getLocalStorage: () => makeMemoryStorage(),
    getSessionStorage: () => makeMemoryStorage(),
    fetchImpl: async (_url, opts) => {
      events.push(JSON.parse(opts.body).event);
      throw new Error('Blocked by content blocker');
    },
  });

  // Invalid tab ignored
  assert.equal(await analytics.trackShowcaseTab('arbitrary_user_input'), false);
  // Valid tab attempts send and returns false gracefully when blocked
  assert.equal(await analytics.trackShowcaseTab('focus'), false);
  assert.deepEqual(events, ['web_showcase_tab:focus']);
});

test('trackInstallerClick emits one click event per click and coalesces rapid duplicates', async () => {
  const beaconPayloads = [];
  let fetchCalls = 0;
  let now = 1000;

  const analytics = createWebsiteAnalytics({
    getNavigator: () => ({
      sendBeacon: (_url, blob) => {
        beaconPayloads.push(blob);
        return true;
      },
    }),
    getLocalStorage: () => makeMemoryStorage(),
    getSessionStorage: () => makeMemoryStorage({ [SESSION_ID_KEY]: 'web-click-test' }),
    getNow: () => now,
    clickCoalesceMs: 1000,
    fetchImpl: async () => {
      fetchCalls += 1;
    },
  });

  // One click sends exactly one beacon event (and does not duplicate via fetch)
  assert.equal(await analytics.trackInstallerClick('exe', 'download'), true);
  assert.equal(beaconPayloads.length, 1);
  assert.equal(fetchCalls, 0);
  const sent = JSON.parse(await beaconPayloads[0].text());
  assert.deepEqual(sent, {
    clientId: 'web-click-test',
    appVersion: WEBSITE_ANALYTICS_VERSION,
    platform: 'web',
    event: 'web_installer_click:exe:download',
  });

  // Accidental double-click within 1000ms coalesces to zero additional events
  now = 1400;
  assert.equal(await analytics.trackInstallerClick('exe', 'download'), false);
  assert.equal(beaconPayloads.length, 1);

  // Separate installer format (.msi) fires its own click event accurately
  assert.equal(await analytics.trackInstallerClick('msi', 'download'), true);
  assert.equal(beaconPayloads.length, 2);
  const msiSent = JSON.parse(await beaconPayloads[1].text());
  assert.equal(msiSent.event, 'web_installer_click:msi:download');
});

test('handleInstallerLinkClick never blocks navigation even when beacon and fetch fail', () => {
  const analytics = createWebsiteAnalytics({
    getNavigator: () => ({
      sendBeacon: () => {
        throw new Error('Blocked by extension');
      },
    }),
    getLocalStorage: () => makeMemoryStorage(),
    getSessionStorage: () => makeMemoryStorage(),
    fetchImpl: () => {
      throw new Error('Blocked synchronously');
    },
  });

  assert.doesNotThrow(() => {
    analytics.handleInstallerLinkClick('exe', 'hero');
    analytics.handleInstallerLinkClick('msi', 'docs');
  });
});
